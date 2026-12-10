#!/usr/bin/env python3
"""Train an experimental LoRA adapter on explicitly approved ASTER JSONL.

Requires a separate GPU environment and reviewed local data.
This does not modify ASTER's production model or deploy anything.
"""
import argparse
import json
import math
import random
import re
from pathlib import Path

BASE = "Qwen/Qwen2.5-0.5B-Instruct"
SECRET = re.compile(r"(?:sk-or-|sk-proj-|api[_ ]?key|private[_ ]?key|password)", re.I)


def read_examples(path):
    rows, seen = [], set()
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        messages = json.loads(line)["messages"]
        if len(messages) != 2 or [m["role"] for m in messages] != ["user", "assistant"]:
            raise ValueError("Expected user/assistant message pairs")
        q, a = (m["content"].strip() for m in messages)
        if not q or not a or SECRET.search(q + " " + a):
            raise ValueError("Empty or potentially sensitive example; review dataset")
        if q in seen:
            continue
        seen.add(q)
        rows.append([{"role": "user", "content": q}, {"role": "assistant", "content": a}])
    if not 20 <= len(rows) <= 10000:
        raise ValueError("Supply 20–10,000 distinct, reviewed examples")
    return rows


def split(rows, seed):
    rows = list(rows)
    random.Random(seed).shuffle(rows)
    n = max(4, round(len(rows) * 0.2))
    return rows[n:], rows[:n]


def tokenise(tok, row, maximum):
    prefix = tok.apply_chat_template(row[:1], tokenize=True, add_generation_prompt=True)
    full = tok.apply_chat_template(row, tokenize=True, add_generation_prompt=False)
    if full[:len(prefix)] != prefix:
        raise ValueError("Chat template prefix mismatch; cannot safely mask prompts")
    if len(full) <= len(prefix) or len(full) > maximum:
        raise ValueError("Example empty or exceeds token limit; shorten it before training")
    return full, [-100] * len(prefix) + full[len(prefix):]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("data")
    ap.add_argument("--output", default="aster-adapter-candidate")
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--epochs", type=int, default=1, choices=[1, 2, 3])
    ap.add_argument("--max-length", type=int, default=768, choices=[256, 512, 768, 1024])
    ap.add_argument("--reviewed", action="store_true", help="Confirm manual review for accuracy, consent and sensitive content")
    args = ap.parse_args()
    if not args.reviewed:
        ap.error("Review every example and pass --reviewed explicitly")
    output = Path(args.output)
    if output.exists():
        ap.error("Use a new output directory; existing checkpoints are never overwritten")
    rows = read_examples(args.data)
    train, val = split(rows, args.seed)

    import torch
    from transformers import AutoTokenizer, AutoModelForCausalLM
    from peft import LoraConfig, get_peft_model

    if not torch.cuda.is_available():
        raise RuntimeError("An external CUDA GPU environment is required")
    torch.manual_seed(args.seed)
    device = torch.device("cuda")
    dtype = torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float32
    tok = AutoTokenizer.from_pretrained(BASE, trust_remote_code=False)
    train = [tokenise(tok, r, args.max_length) for r in train]
    val = [tokenise(tok, r, args.max_length) for r in val]
    model = AutoModelForCausalLM.from_pretrained(BASE, torch_dtype=dtype, trust_remote_code=False).to(device)
    model.config.use_cache = False
    model = get_peft_model(model, LoraConfig(r=8, lora_alpha=16, lora_dropout=0.05,
                                           target_modules=["q_proj", "v_proj"],
                                           task_type="CAUSAL_LM"))
    optimizer = torch.optim.AdamW((p for p in model.parameters() if p.requires_grad), lr=5e-5)

    def loss_for(example):
        ids, labels = example
        x = torch.tensor([ids], device=device)
        y = torch.tensor([labels], device=device)
        return model(input_ids=x, labels=y).loss

    def evaluate():
        model.eval()
        with torch.no_grad():
            losses = [float(loss_for(e).item()) for e in val]
        if not all(math.isfinite(x) for x in losses):
            raise RuntimeError("Non-finite validation loss")
        return sum(losses) / len(losses)

    before = evaluate()
    rng = random.Random(args.seed)
    for epoch in range(args.epochs):
        model.train()
        rng.shuffle(train)
        for example in train:
            optimizer.zero_grad(set_to_none=True)
            loss = loss_for(example)
            if not torch.isfinite(loss):
                raise RuntimeError("Non-finite training loss; candidate rejected")
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
    after = evaluate()
    passed = after < before
    output.mkdir(parents=True)
    report = {"base_model": BASE, "train_examples": len(train), "validation_examples": len(val),
              "before_loss": before, "after_loss": after, "candidate_saved": passed,
              "production_deployed": False,
              "warning": "Small held-out loss is not a general intelligence benchmark or safety approval."}
    (output / "evaluation.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    if passed:
        model.save_pretrained(output / "adapter")
        tok.save_pretrained(output / "adapter")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
