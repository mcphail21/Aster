import SwiftUI
import AVFoundation

struct ChatLine: Identifiable {
    let id = UUID()
    let role: String
    let content: String
}
struct APIMessage: Codable {
    let role: String
    let content: String
}
struct BetaReply: Decodable {
    let ready: Bool?
    let text: String?
    let model: String?
    let remaining: Int?
    let incomplete: Bool?
    let error: String?
}
struct BetaBody: Encodable {
    let consent: Bool
    let messages: [APIMessage]?
    let max_tokens: Int?
}
enum BetaError: LocalizedError {
    case unconfigured, denied(String), invalid
    var errorDescription: String? {
        switch self {
        case .unconfigured: return "The developer has not activated the beta backend."
        case .denied(let message): return message
        case .invalid: return "The server returned an invalid response."
        }
    }
}
final class NoRedirect: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse, newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
        completionHandler(nil)
    }
}
struct BetaAPI {
    static func endpoint() throws -> String {
        let value = Bundle.main.object(forInfoDictionaryKey: "ASTERBackendURL") as? String ?? ""
        guard value.range(of: #"^https://aster-beta\.[a-z0-9-]+\.workers\.dev$"#, options: .regularExpression) != nil else { throw BetaError.unconfigured }
        return value
    }
    static func call(_ path: String, code: String, body: BetaBody) async throws -> BetaReply {
        guard code.range(of: #"^[A-Za-z0-9_-]{32,128}$"#, options: .regularExpression) != nil else { throw BetaError.denied("Enter a valid private invitation.") }
        guard let url = URL(string: try endpoint() + path) else { throw BetaError.unconfigured }
        var req = URLRequest(url: url)
        req.httpMethod = "POST"
        req.timeoutInterval = 60
        req.setValue("Bearer " + code, forHTTPHeaderField: "Authorization")
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.httpBody = try JSONEncoder().encode(body)
        let config = URLSessionConfiguration.ephemeral
        config.urlCache = nil
        config.httpCookieStorage = nil
        let session = URLSession(configuration: config, delegate: NoRedirect(), delegateQueue: nil)
        defer { session.finishTasksAndInvalidate() }
        let (data, response) = try await session.data(for: req)
        guard let http = response as? HTTPURLResponse, let result = try? JSONDecoder().decode(BetaReply.self, from: data) else { throw BetaError.invalid }
        guard (200..<300).contains(http.statusCode) else { throw BetaError.denied(result.error ?? "Server unavailable.") }
        return result
    }
}

@main
struct AsterApp: App {
    var body: some Scene { WindowGroup { AsterView().preferredColorScheme(.dark) } }
}
struct AsterView: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var invite = ""
    @State private var consent = false
    @State private var ready = false
    @State private var busy = false
    @State private var message = ""
    @State private var draft = ""
    @State private var lines: [ChatLine] = []
    @State private var remaining: Int?
    @State private var orbit = false
    @State private var speaker = AVSpeechSynthesizer()
    private let blue = Color(red: 0.10, green: 0.58, blue: 1)
    var body: some View {
        VStack(spacing: 12) {
            HStack {
                Button { speaker.stopSpeaking(at: .immediate); ready = false; invite = ""; consent = false; lines = []; remaining = nil; message = "" } label: {
                    Image(systemName: "rectangle.portrait.and.arrow.right").font(.title3)
                }.disabled(busy || !ready).accessibilityLabel("Disconnect and clear session")
                Spacer()
                ZStack {
                    Circle().stroke(blue.opacity(0.28), lineWidth: 1).frame(width: 48,height: 48)
                    Ellipse().stroke(blue.opacity(0.7),lineWidth: 1).frame(width: 53,height: 25).rotationEffect(.degrees(orbit ? 360 : 0))
                    Image(systemName: "sparkle").font(.system(size: 29)).foregroundStyle(blue).shadow(color: blue.opacity(0.7), radius: 10)
                }.accessibilityHidden(true)
                Text("A S T E R").font(.headline).foregroundStyle(LinearGradient(colors: [.white, Color(red: 0.60, green: 0.67, blue: 0.76), .white], startPoint: .top, endPoint: .bottom))
                Spacer()
                Button { lines = []; speaker.stopSpeaking(at: .immediate) } label: { Image(systemName: "square.and.pencil").font(.title3) }.disabled(busy || !ready).accessibilityLabel("New conversation")
            }.padding(.horizontal)
            Text(ready ? "PRIVATE BETA" : "NATIVE iOS PROTOTYPE").font(.caption2).tracking(2).foregroundStyle(blue)
            if let remaining { Text("\(remaining) model requests left today").font(.caption).foregroundStyle(.secondary) }
            if !ready {
                Spacer()
                Text("Ask ASTER").font(.system(.largeTitle, design: .default).weight(.semibold))
                Text("Private, invitation-only text beta.").foregroundStyle(.secondary)
                SecureField("Beta invitation", text: $invite).textInputAutocapitalization(.never).autocorrectionDisabled().padding().background(.white.opacity(0.07), in: RoundedRectangle(cornerRadius: 14))
                Toggle("I agree to send my messages and recent context to the ASTER backend, OpenRouter and AI providers. Avoid sensitive information.", isOn: $consent).font(.footnote)
                Button(busy ? "Connecting…" : "Connect ASTER") { Task { await connect() } }.buttonStyle(.borderedProminent).tint(blue).disabled(!consent || invite.isEmpty || busy)
                Text("No personal API key required. Invitations and conversations remain in memory during this session. External provider retention may differ.").font(.caption).foregroundStyle(.secondary)
                Spacer()
            } else {
                ScrollViewReader { reader in
                    ScrollView {
                        LazyVStack(alignment: .leading, spacing: 16) {
                            ForEach(lines) { line in
                                VStack(alignment: .leading, spacing: 8) {
                                    Text(line.role == "user" ? "YOU" : "ASTER").font(.caption2).tracking(2).foregroundStyle(blue)
                                    Text(line.content).textSelection(.enabled)
                                    if line.role == "assistant" {
                                        HStack {
                                            ShareLink(item: line.content) { Label("Share", systemImage: "square.and.arrow.up") }
                                            Button { speaker.stopSpeaking(at: .immediate); let speech = AVSpeechUtterance(string: String(line.content.prefix(4000))); speech.voice = AVSpeechSynthesisVoice(language: "en-GB"); speaker.speak(speech) } label: { Label("Listen", systemImage: "speaker.wave.2") }
                                        }.font(.caption)
                                    }
                                }.padding(15).frame(maxWidth: .infinity, alignment: .leading).background(.white.opacity(0.055), in: RoundedRectangle(cornerRadius: 20)).overlay { RoundedRectangle(cornerRadius: 20).stroke(blue.opacity(0.22)) }.id(line.id)
                            }
                            if busy { ProgressView("ASTER is processing…").tint(blue) }
                        }.padding(.vertical, 8)
                    }.onChange(of: lines.count) { _, _ in if let id = lines.last?.id { reader.scrollTo(id, anchor: .bottom) } }
                }
                HStack {
                    TextField("Ask ASTER anything…", text: $draft, axis: .vertical).lineLimit(1...4).padding(13).background(.white.opacity(0.07), in: RoundedRectangle(cornerRadius: 21))
                    Button { Task { await send() } } label: { Image(systemName: "arrow.up.circle.fill").font(.system(size: 43)).foregroundStyle(blue) }.disabled(busy || draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty).accessibilityLabel("Send")
                }
            }
            if !message.isEmpty { Text(message).font(.footnote).foregroundStyle(.orange).accessibilityLabel(message) }
            Text("Experimental AI · Verify important information").font(.caption2).foregroundStyle(.secondary)
        }.padding(16).frame(maxWidth: .infinity,maxHeight: .infinity)
        .background { LinearGradient(colors: [Color(red: 0.025,green: 0.07,blue: 0.14),.black,.black], startPoint: .top, endPoint: .bottom).ignoresSafeArea() }
        .onAppear { if !reduceMotion { withAnimation(.linear(duration: 15).repeatForever(autoreverses: false)) { orbit = true } } }
    }
    @MainActor private func connect() async {
        guard !busy && consent else { return }
        busy = true; message = ""
        defer { busy = false }
        do {
            let response = try await BetaAPI.call("/v1/session", code: invite, body: BetaBody(consent: true, messages: nil, max_tokens: nil))
            guard response.ready == true else { throw BetaError.invalid }
            ready = true
        } catch { message = error.localizedDescription; invite = "" }
    }
    @MainActor private func send() async {
        let question = String(draft.trimmingCharacters(in: .whitespacesAndNewlines).prefix(3500))
        guard ready && consent && !busy && !question.isEmpty else { return }
        busy = true; message = ""; draft = ""
        lines.append(ChatLine(role: "user", content: question))
        defer { busy = false }
        do {
            let context = lines.suffix(8).map { APIMessage(role: $0.role, content: String($0.content.prefix(3000))) }
            let result = try await BetaAPI.call("/v1/chat", code: invite, body: BetaBody(consent: true, messages: context, max_tokens: 1200))
            guard let answer = result.text, !answer.isEmpty else { throw BetaError.invalid }
            lines.append(ChatLine(role: "assistant", content: answer + (result.incomplete == true ? "\n\n[Response incomplete: token limit reached.]" : "")))
            remaining = result.remaining
        } catch { message = error.localizedDescription }
    }
}
