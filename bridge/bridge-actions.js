// The actions PhishAgentic shares with other agent sites, through its action bridge.
// The bridge loads this file in a hidden frame on this site's origin, which has no page
// of PhishAgentic's. It reuses analyzePhishing from script.js, which wires the page only
// when its elements exist.
import { analyzePhishing } from "../script.js";

/**
 * Shares the analysis of a text with every site. It returns only the analysis of the text
 * the caller's visitor pasted: no private data, and it never opens a link.
 */
class BridgeActions {
  static MAX_LENGTH = 4000;

  /**
   * Register the shared read.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.analyzeMessageAction());
  }

  /**
   * Describe the shared read.
   *
   * :return: The action definition.
   */
  static analyzeMessageAction() {
    return {
      name: "analyze_message",
      description: "Analiza un mensaje o link sospechoso y devuelve el veredicto (level green, yellow o red), las señales encontradas y un consejo. Solo revisa el texto y la forma del link: nunca abre el link. No cambia nada. Llámala cada vez que el visitante pegue o pida revisar un mensaje, y reporta solo lo que devuelve.",
      effect: "read",
      availability: "bridge",
      // It returns only the analysis of the text the visitor pasted, nothing private.
      callerOrigins: ["*"],
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["text"],
        properties: {
          text: {
            type: "string",
            minLength: 1,
            maxLength: 4000,
            description: "El mensaje o link sospechoso, tal como lo pegó el visitante. Nunca una contraseña.",
          },
        },
      },
      execute: BridgeActions.analyzeMessage,
    };
  }

  /**
   * Analyze the text with the same function the page uses.
   *
   * :param args: The validated arguments with text.
   * :return: The analysis, or {ok: false, reason, field}.
   */
  static analyzeMessage(args) {
    const clean = typeof args.text === "string" ? args.text.trim() : "";
    if (!clean || clean.length > BridgeActions.MAX_LENGTH) {
      return {ok: false, reason: "El texto está vacío o es demasiado largo.", field: "text"};
    }
    const r = analyzePhishing(clean);
    return {ok: true, level: r.level, verdict: r.verdict, score: r.score, signals: r.signals, advice: r.advice, linkOpened: false};
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;
