# 🎣 PhishAgentic

**Is it real, or is it phishing?**

PhishAgentic is an agentified phishing detector built for the
[Open Agentic Web Challenge](https://github.com/cognizant-ai-labs/agentic-web).

Paste a suspicious message or link. PhishAgentic explains the warning
signals in plain language and shows a traffic-light verdict:

- **Very likely phishing** — do not click, pay, or share data.
- **Suspicious** — verify through the official app or website.
- **No clear phishing signals** — still, type official addresses yourself.

The agent proposes. The human decides.

## How it works

The detector never opens the suspicious link. It analyzes the text and
the link structure locally in the browser, checking signals such as:

- A message that claims to be a bank or company, but the domain is not
  the official one (for example, `bbva-seguro-login.xyz` instead of `bbva.mx`)
- Suspicious domain extensions often used in scams (`.xyz`, `.top`, `.click`)
- Links without encryption (`http://`)
- Direct IP addresses and disguised domains (punycode)
- Shortened links that hide the real destination
- Requests for passwords, urgent payment pressure, fake prizes,
  account-blocking threats, and "retained package" scams

It also recognizes official domains, so a real message can come back green.

## Try it

Open `index.html` through a local server:

​```bash
python -m http.server 8080
​```

Then visit `http://127.0.0.1:8080` and try the four built-in examples:
fake bank, fake package, fake prize, and a real email.

## Safety rules

- Never paste your password into PhishAgentic or any detector.
- PhishAgentic does not visit the suspicious link.
- A green result is not a guarantee. It means no known signals were found.
- When in doubt, open the official app or type the official address yourself.

## Roadmap

- [x] Phishing detector page with traffic-light verdict and examples
- [ ] Agentify with the official Open Agentic Web runtime and
      `agent-manifest.json`, so other agents can ask PhishAgentic
      to check a message before following a link
- [ ] Public deployment and conformance check
- [ ] Demo video

## Author

Built by [FORDY2411](https://github.com/FORDY2411), a software development
student in Jalisco, Mexico, learning ethical hacking one lab at a time.