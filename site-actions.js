// Registers PhishAgentic's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// Import the page script by the same URL the page uses (no ?v= query), or the actions
// get a second, separate copy of the page state.
import { App } from "./script.js";

/**
 * Describes the site's operations as actions the agents can call. Each wraps the page
 * object's method, so the assistant and the page's own button share one set of rules.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.analyzeMessageAction());
    actions.register(SiteActions.showResultAction());
  }

  /**
   * The text argument both actions take.
   *
   * :return: The schema of the whole input.
   */
  static textSchema() {
    return {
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
    };
  }

  /**
   * Describe the read action: analyze a suspicious text. Changes nothing on the page.
   *
   * :return: The action definition.
   */
  static analyzeMessageAction() {
    return {
      name: "analyze_message",
      description: "Analiza un mensaje o link sospechoso y devuelve el veredicto (level green, yellow o red), las señales encontradas y un consejo. Solo revisa el texto y la forma del link: nunca abre el link. No cambia la página. Llámala cada vez que el visitante pegue o pida revisar un mensaje, y reporta solo lo que devuelve.",
      effect: "read",
      inputSchema: SiteActions.textSchema(),
      execute: SiteActions.analyzeMessage,
    };
  }

  /**
   * Analyze through the page object, without touching the page.
   *
   * :param args: The validated arguments with text.
   * :return: The analysis, or {ok: false, reason, field}.
   */
  static analyzeMessage(args) {
    return App.page.analyze(args.text);
  }

  /**
   * Describe the reversible write: paint the traffic light on the page.
   *
   * :return: The action definition.
   */
  static showResultAction() {
    return {
      name: "show_result",
      description: "Pinta en la página el semáforo con el resultado del mismo análisis y deja el texto en la caja. Llámala solo cuando el visitante pida verlo en la página. Es reversible: puede analizar otro texto cuando quiera. No envía, paga ni comparte nada, y no abre el link.",
      effect: "write",
      inputSchema: SiteActions.textSchema(),
      execute: SiteActions.showResult,
    };
  }

  /**
   * Paint the result through the page object, as the page's own button does.
   *
   * :param args: The validated arguments with text.
   * :return: The analysis, or {ok: false, reason, field}.
   */
  static showResult(args) {
    return App.page.show(args.text);
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
