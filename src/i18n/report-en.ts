import type { ReportCopy } from "./report";

export const reportEn: ReportCopy = {
  title: "Report Abuse — Sakala",
  description:
    "Report an app on Sakala that scams people, spreads malware, or disrupts other systems. You do not need an account.",
  eyebrow: "Abuse report",
  heading: "Report an app that harms people",
  lead: "For apps running on Sakala, usually at a sakala.app address, that scam people, spread malware, or disrupt other systems. You do not need an account.",
  home: "Home",

  victim: {
    title: "Already entered your details or sent money? Do this first.",
    steps: [
      {
        label: "Password.",
        text: "Change it now at the service's official address, and on every other account that uses the same password.",
      },
      {
        label: "Card, PIN, or one-time code.",
        text: "Contact your bank or e-wallet using the number on your card or in its official app, and ask them to block access.",
      },
      {
        label: "Money already sent.",
        text: "Contact your bank right away. In Indonesia, then report it to the Indonesia Anti-Scam Centre at",
        link: {
          label: "iasc.ojk.go.id",
          href: "https://iasc.ojk.go.id",
          after:
            ", or call 157 if you are unsure. Elsewhere, contact your local police.",
        },
      },
      {
        label: "A file you already opened.",
        text: "Disconnect that device from the internet, scan it with antivirus software, and do not sign in to anything from it.",
      },
    ],
    limit:
      "We can stop the app, but we cannot recover your money or your account.",
  },

  form: {
    title: "Your report",
    optional: "optional",
    choose: "Choose one",
    fields: {
      target_url: {
        label: "Address of the problem",
        hint: "Copy all of it, for example example.sakala.app/login. You do not need to open it again.",
        error:
          "Enter one website address, for example example.sakala.app/login. The limit is 2,048 characters.",
      },
      category: {
        label: "Kind of problem",
        hint: "Pick the closest one. It is fine if you are not sure.",
        error: "Choose one kind of problem.",
      },
      description: {
        label: "What you saw",
        hint: "Tell us when it happened and where you got the address. Do not include passwords, PINs, one-time codes, or card numbers.",
        error: "Tell us what you saw, in at most 5,000 characters.",
      },
      reporter_email: {
        label: "Email",
        hint: "To send you the report number, and in case we need to ask something.",
        error:
          "Enter a complete email address, for example name@example.com, or leave it empty.",
      },
      reporter_name: {
        label: "Name",
        hint: "A nickname is fine.",
        error: "Use at most 100 characters, or leave it empty.",
      },
    },
    categories: {
      phishing: "Scam or fake page (phishing)",
      malware: "Malware or a harmful download",
      spam: "Spam",
      scanning: "Scanning or attacks",
      proxy: "Proxy, VPN, or tunnel",
      mining: "Cryptocurrency mining",
      illegal_content: "Illegal content",
      copyright: "Copyright infringement",
      other: "Something else",
    },
    trap: "Leave this field empty",
    contactTitle: "How to reach you",
    contactNote:
      "You can leave this empty. We do not give your name or email to the owner of the app, unless the law requires it.",
    checkTitle: "Bot check",
    checkNote:
      "This check uses Cloudflare Turnstile, so Cloudflare processes your IP address and technical data about your browser.",
    checkPolicy: "Turnstile privacy policy",
    checkMissing:
      "The bot check could not load, so this form cannot be sent yet. An ad blocker or your network may be stopping it. You can reload the page, but copy your entries first, because they will be lost. Or email your report to",
    checkPending:
      "The bot check is not finished. Wait until the box shows success, then send again. If it never finishes, email your report to",
    noScript: {
      title: "This form needs JavaScript",
      text: "The bot check does not run without JavaScript, and your report would be rejected without it. Turn JavaScript on, or email your report to",
    },
    draftNote:
      "While the report is being sent, your entries are kept in this tab so they are not lost if something needs fixing.",
    submit: "Send report",
    submitting: "Sending…",
    tooLong: "Too long: {length} characters, the limit is {max}.",
  },

  errors: {
    invalid: {
      title: "Your report was not sent, some entries need fixing",
      text: "Check your entries and send it again. If it is still rejected, email your report to",
    },
    captcha: {
      title: "Your report was not sent, the bot check did not pass",
      text: "Wait until the check above the send button shows success, then send again. If it keeps failing, email your report to",
    },
    rate_limited: {
      title: "Your report was not sent, there were too many attempts",
      text: "The number of reports per hour from one internet address is limited, and campus or office networks often share one address. Try again in an hour. If it is urgent, email your report to",
    },
    unavailable: {
      title: "Your report was not sent, something failed on our side",
      text: "Try again in a few minutes. If it is urgent, email your report to",
    },
  },
  restored:
    "Your entries are back in the form. Do not reload this page, because they would be lost.",
  notRestored:
    "Sorry, your entries could not be restored, so you need to write them again.",

  email: {
    title: "Prefer email?",
    short: "Cannot or do not want to use the form? Email",
    text: "Send the same details to this address. Screenshots and email headers are also easier to send this way.",
    link: "Write an email report",
    subject: "Abuse report",
    body: [
      "Address of the problem:",
      "What I saw:",
      "When, and where I got the address:",
    ],
  },

  guide: {
    title: "What makes a report quick to handle",
    items: [
      "The address is complete, including the part after the slash, not only the site name.",
      "The description says what is imitated or asked for, for example “copies a bank login page and asks for a one-time code”.",
      "The time is included, because pages like this change often.",
    ],
    childTitle: "Sexual content involving children",
    child:
      "Send only the address. Do not save, screenshot, or forward the images.",
    afterTitle: "After you report",
    after: [
      "We review the report. For clear phishing, malware, or attacks we aim to act within 24 hours. That is not a guarantee, because a small team runs Sakala.",
      "If it breaks our policy, the project can be suspended and its address stops working.",
      "We cannot always tell you the outcome.",
    ],
    policyLink: "Read the Acceptable Use Policy (in Indonesian)",
    securityTitle: "Found a security flaw in Sakala?",
    security: "Do not use this form. Report it privately through the",
    securityLink: "security policy on GitHub",
  },

  thanks: {
    title: "Thank You for Reporting — Sakala",
    description: "Your abuse report number and what happens next.",
    heading: "Thank you for reporting",
    received: "We have received your report.",
    referenceLabel: "Report number",
    keep: "Keep this number. If you gave an email address, we also send it there. If that email does not arrive, your report is still on record.",
    noReference: {
      title: "This page was opened without a report number",
      text: "If you just sent a report and no number appears, ask us by email at",
    },
    noScript:
      "Your report number is in the address of this page, after “ref=”.",
    nextTitle: "What happens next",
    next: [
      "We review the report. For clear phishing, malware, or attacks we aim to act within 24 hours, but that is not a guarantee.",
      "If it breaks our policy, the project can be suspended and its address stops working.",
      "We contact you only if we need to ask something, and only if you gave an email address.",
    ],
    victim: "Did you enter details or send money there?",
    victimLink: "See what to take care of first",
    addTitle: "Something to add?",
    add: "Send an email and mention your report number. The address is",
  },
};
