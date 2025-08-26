import React from 'react';

const Privacy: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white p-8">
      <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow p-8">
        <h1 className="text-2xl font-bold mb-4">Datenschutzerklärung</h1>

        <section className="mb-4">
          <h2 className="text-lg font-semibold">1. Verantwortlicher</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
            Ole Jensen
            <br />Seestraße 139, 25469 Halstenbek, Deutschland
            <br /><a href="mailto:olejensenham@gmail.com" className="underline">olejensenham@gmail.com</a>
          </p>
        </section>

        <section className="mb-4">
          <h2 className="text-lg font-semibold">2. Erhobene Daten & Zwecke</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
            Wir verarbeiten nur die Daten, die für den Betrieb dieser WebApp erforderlich sind:
          </p>
          <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 mt-2">
            <li><strong>Server-Logs:</strong> IP-Adresse (ggf. pseudonymisiert), Datum, Uhrzeit, Browser, Betriebssystem – Zweck: Betrieb, Sicherheit und Fehleranalyse.</li>
            <li><strong>Registrierung:</strong> Benutzername und Passwort-Hash – Zweck: Bereitstellung und Verwaltung eines Benutzerkontos.</li>
            <li><strong>Konversationen:</strong> Inhalte der vom Nutzer erzeugten Konversationen (Text) – Zweck: Speicherung und Darstellung innerhalb des Nutzerkontos. Konversationen sind ausschließlich für den Ersteller sichtbar; andere Nutzer haben keinen Zugriff.</li>
          </ul>
        </section>

        <section className="mb-4">
          <h2 className="text-lg font-semibold">3. Rechtsgrundlagen</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
            Für die Datenverarbeitung gelten folgende Rechtsgrundlagen:
          </p>
          <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 mt-2">
            <li>Server-Logs: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse – Betrieb und Sicherheit der WebApp).</li>
            <li>Registrierung und Vertragsdurchführung: Art. 6 Abs. 1 lit. b DSGVO (Erfüllung des Nutzungsverhältnisses).</li>
          </ul>
        </section>

        <section className="mb-4">
          <h2 className="text-lg font-semibold">4. Speicherung & Löschung</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
            Server-Logs werden nur so lange gespeichert, wie es für Betrieb und Sicherheit erforderlich ist, regelmäßig jedoch nicht länger als 7–14 Tage.
            Benutzerkonten werden grundsätzlich bis zur Löschung durch den Nutzer oder bis zur berechtigten Entfernung durch den Verantwortlichen gespeichert.
            Passwörter werden niemals im Klartext gespeichert; es werden nur sichere, einseitig berechnete Hashwerte (z. B. bcrypt/argon2) gespeichert.
          </p>
        </section>

        <section className="mb-4">
          <h2 className="text-lg font-semibold">5. Weitergabe an Dritte</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
            Es findet keine Weitergabe personenbezogener Daten an Dritte statt, außer wenn:
          </p>
          <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 mt-2">
            <li>Eine gesetzliche Verpflichtung besteht, oder</li>
            <li>Die Weitergabe an eingesetzte Auftragsverarbeiter (z. B. Hosting-Provider) erforderlich ist. In diesem Fall bestehen Verträge zur Auftragsverarbeitung gemäß Art. 28 DSGVO.</li>
          </ul>
        </section>

        <section className="mb-4">
          <h2 className="text-lg font-semibold">6. Externe Dienstleister / LLM‑Provider</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
            Zur Erzeugung von Textantworten nutzt die WebApp einen externen Sprachmodell‑Dienst über OpenRouter (Provider: DeepSeek). Dabei werden Texteingaben (z. B. Prompts, Konversationsinhalte) an den Provider übermittelt, damit dieser die Antwort generiert.
            Die Übermittlung erfolgt nur im Rahmen der Funktionalität der WebApp. Da es sich um ein Non‑Profit‑Projekt handelt, sind die über die WebApp laufenden Anfragen an den Provider pro Tag limitiert; dies kann dazu führen, dass an einem Tag nur eine begrenzte Anzahl von Anfragen möglich ist.
            Bitte senden Sie keine besonderen oder hochsensiblen personenbezogenen Daten über die Konversationsfunktion, da die Verarbeitung durch den externen Dienstleister erfolgt.
          </p>
        </section>

        <section className="mb-4">
          <h2 className="text-lg font-semibold">6. Cookies / Tracking</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
            Es werden ausschließlich technisch notwendige Cookies verwendet (z. B. Session-Cookie für eingeloggte Sitzungen). Es findet kein Tracking durch Drittanbieter statt und es werden keine Drittanbieter-Cookies gesetzt.
          </p>
        </section>

        <section className="mb-4">
          <h2 className="text-lg font-semibold">7. Rechte der betroffenen Personen</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
            Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) sowie Beschwerde bei einer Aufsichtsbehörde (Art. 77 DSGVO).
          </p>
        </section>

        <section className="mb-4">
          <h2 className="text-lg font-semibold">8. Kontakt für Datenschutzfragen</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
            Für Auskünfte, Löschungsanfragen oder sonstige Datenschutzfragen erreichen Sie uns unter:
          </p>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
            <a href="mailto:olejensenham@gmail.com" className="underline">olejensenham@gmail.com</a>
          </p>
        </section>

        <section className="mb-4">
          <h2 className="text-lg font-semibold">Feedback & Verbesserungsvorschläge</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
            Verbesserungsvorschläge, Fehlerhinweise oder inhaltliches Feedback zur WebApp sind willkommen. Bitte senden Sie entsprechende Hinweise per E‑Mail an <a href="mailto:olejensenham@gmail.com" className="underline">olejensenham@gmail.com</a>.
          </p>
        </section>

        <section className="mb-4">
          <h2 className="text-lg font-semibold">9. Aufsichtsbehörde</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
            Sie können sich zur Durchsetzung Ihrer Rechte bei der zuständigen Datenschutzaufsichtsbehörde beschweren. Zuständige Behörde ist die Landesdatenschutzbehörde Ihres Bundeslandes.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">10. Stand / Version</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">Version: 1.0 — Stand: 19.08.2025</p>
        </section>
      </div>
    </div>
  );
};

export default Privacy;
