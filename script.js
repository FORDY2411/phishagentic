const OFFICIAL = {
  cisco: ["cisco.com"],
  google: ["google.com"],
  microsoft: ["microsoft.com", "live.com"],
  paypal: ["paypal.com"],
  amazon: ["amazon.com", "amazon.com.mx"],
  netflix: ["netflix.com"],
  bbva: ["bbva.mx", "bbva.com"],
  banamex: ["banamex.com"],
  dhl: ["dhl.com"],
  fedex: ["fedex.com"],
  mercadolibre: ["mercadolibre.com.mx"],
  mercadopago: ["mercadopago.com.mx"]
};

const EXAMPLES = {
  banco: "BBVA: Tu cuenta fue suspendida por seguridad. Verifica tu contraseña en las próximas 2 horas o será bloqueada: http://bbva-seguro-login.xyz/verificar",
  paquete: "DHL: Tu paquete está retenido. Paga $49 de aduana hoy para liberarlo: https://dhl-mexico-envios.top/pagar",
  premio: "¡FELICIDADES! Ganaste un iPhone 17. Reclama tu premio ahora, solo paga el envío con tarjeta: https://premios-mexico.click/ganar",
  real: "Cisco Networking Academy: 12 Days of Learning, un tema nuevo cada día del 21 de diciembre al 1 de enero. Revisa el blog oficial: https://blogs.cisco.com/learning/12-days-of-learning-2026-day-1"
};

function extractUrls(text) {
  return text.match(/https?:\/\/[^\s]+/gi) || [];
}

function domainOf(url) {
  try { return new URL(url).hostname.toLowerCase(); }
  catch { return ""; }
}

function analyzePhishing(text) {
  const lower = text.toLowerCase();
  const signals = [];
  let score = 0;

  const add = (points, message) => { score += points; signals.push(message); };

  for (const url of extractUrls(text)) {
    const domain = domainOf(url);
    if (!domain) continue;

    if (url.startsWith("http://")) add(2, `El link usa http sin cifrado: ${domain}`);
    if (/^\d+\.\d+\.\d+\.\d+$/.test(domain)) add(3, `El link va a una IP directa, no a un dominio: ${domain}`);
    if (domain.includes("xn--")) add(3, `Dominio con caracteres disfrazados (punycode): ${domain}`);
    if (/\.(xyz|top|click|zip|mov|quest|online)$/.test(domain)) add(2, `Extensión de dominio muy usada en estafas: ${domain}`);
    if (["bit.ly", "tinyurl.com", "t.co"].includes(domain)) add(2, `Link acortado, no se ve el destino real: ${domain}`);
    if (domain.split(".").length >= 4) add(1, `Demasiados subdominios, truco para esconder el dominio real: ${domain}`);

    for (const [brand, officials] of Object.entries(OFFICIAL)) {
      const mentionsBrand = lower.includes(brand) || domain.includes(brand);
      const isOfficial = officials.some((d) => domain === d || domain.endsWith("." + d));
      if (mentionsBrand && domain.includes(brand) && !isOfficial) {
        add(4, `Dice ser ${brand} pero el dominio no es el oficial (${officials[0]}): ${domain}`);
      }
      if (isOfficial) signals.push(`El dominio sí es oficial de ${brand}: ${domain}`);
    }
  }

  const checks = [
    [3, /contraseña|password|nip|clave de acceso/, "Te pide contraseña o clave. Ningún banco o empresa seria lo pide por mensaje."],
    [2, /suspendida|bloqueada|será bloqueada|cuenta cerrada/, "Amenaza con bloquear tu cuenta, presión típica de estafa."],
    [2, /urgente|últimas horas|próximas \d+ horas|solo hoy|inmediatamente/, "Urgencia falsa para que no pienses ni verifiques."],
    [2, /ganaste|premio|felicidades|iphone gratis/, "Premio que no pediste, carnada clásica."],
    [2, /paga|pago de|tarjeta de regalo|transferencia inmediata/, "Te pide pagar o transferir rápido."],
    [2, /paquete retenido|aduana|liberar tu paquete/, "Paquete retenido con pago, estafa muy común en México."]
  ];

  for (const [points, pattern, message] of checks) {
    if (pattern.test(lower)) add(points, message);
  }

  let level = "green";
  let verdict = "Sin señales claras de phishing";
  let advice = "Aun así, entra siempre escribiendo tú la dirección oficial o desde la app, no desde el link.";

  if (score >= 5) {
    level = "red";
    verdict = "Muy probablemente phishing";
    advice = "No hagas clic, no pagues y no des datos. Si te preocupa tu cuenta, entra por la app oficial o llama al número de tu tarjeta.";
  } else if (score >= 2) {
    level = "yellow";
    verdict = "Sospechoso, verifica antes";
    advice = "No uses el link del mensaje. Busca el sitio oficial por tu cuenta y confirma ahí si el aviso es real.";
  }

  if (signals.length === 0) signals.push("No se detectaron señales conocidas en el texto.");
  return { score, level, verdict, signals, advice };
}

const input = document.getElementById("input");
const result = document.getElementById("result");

function showResult() {
  const r = analyzePhishing(input.value.trim());
  result.hidden = false;
  result.className = r.level;
  document.getElementById("verdict").textContent = r.verdict;
  document.getElementById("signals").innerHTML =
    r.signals.map((s) => `<li>${s}</li>`).join("");
  document.getElementById("advice").textContent = r.advice;
}

document.getElementById("analyze").addEventListener("click", showResult);

document.querySelectorAll("[data-example]").forEach((button) => {
  button.addEventListener("click", () => {
    input.value = EXAMPLES[button.dataset.example];
    showResult();
  });
});

// Para la etapa agentificada: otros agentes podrán llamar esta acción.
window.PhishAgentic = { analyze: analyzePhishing };