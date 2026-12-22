# PhishAgentic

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

Serve the folder with the skill's server (it sends the CORS header other agent
sites need). From the folder that contains both `agentic-web/` and `phisagentic/`:

```bash
node agentic-web/skills/agentify-website/scripts/serve_site.mjs phisagentic --port 8080
```

Then visit `http://127.0.0.1:8080`. The page works without the assistant: try the
four built-in examples. To chat with the assistant, open **AI model settings**, paste
your own LLM key and save. On `localhost`/`127.0.0.1` the runtime also saves the key in a
cookie any local site can read, so use a key with a low spending limit; afterwards select
**Delete setup** under **Advanced settings (optional)** and close the tab.

The assistant sends your messages, and the page data it reads, to the LLM provider you
pick. The analysis itself runs in your browser.

## Agent

- Network `phishagentic_assistant`, one agent (`phishagentic_assistant`), replies in Spanish.
- `analyze_message` (read): analyzes the pasted text or link with `analyzePhishing` and
  returns verdict, signals and advice. Never opens the link.
- `show_result` (reversible write): paints the traffic light on the page.
- No irreversible actions: nothing is sent, paid or shared.
- Network URL: `<your host>/phishagentic_assistant`. Other agent sites get only
  `analyze_message` (through `bridge/bridge-actions.js`, `callerOrigins: "*"`: it returns
  only the analysis of the text their visitor pastes). They get no page tools.

## Files

`index.html`, `style.css`, `script.js` (page + `analyzePhishing`), `site.js`,
`site-actions.js`, `phishagentic_assistant.hocon` (source) and generated
`phishagentic_assistant.network.json`, `agent-manifest.json`, `links.json`,
`agent-mcp.json`, `.well-known/`, `bridge/`, `runtime/` (unchanged copy), `tests/`.

Tests: `node --test "tests/*.test.mjs"`.

## Safety rules

- Never paste your password into PhishAgentic or any detector.
- PhishAgentic does not visit the suspicious link.
- A green result is not a guarantee. It means no known signals were found.
- When in doubt, open the official app or type the official address yourself.

## Roadmap

- [x] Phishing detector page with traffic-light verdict and examples
- [x] Agentify with the official Open Agentic Web runtime and
      `agent-manifest.json`, so other agents can ask PhishAgentic
      to check a message before following a link
- [ ] Public deployment and conformance check
- [ ] Demo video

## Author

Built by [FORDY2411](https://github.com/FORDY2411), a software development
student in Jalisco, Mexico, learning ethical hacking one lab at a time.
