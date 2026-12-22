# EnPhiSim — Phishing and Social-Engineering Curriculum Expansion

**Status:** Curriculum specification for review; not yet a claim that these cases are implemented in the application.  
**Scope:** Defensive education using fictional evidence, simulated interfaces and non-operational decisions.  
**Compatibility:** Additive to the existing catalogue. Preserve all published lesson IDs, answer keys, progress records and course-version contracts unless a separately reviewed migration is approved.

## Learning design

Each case should teach learners to:
1. identify the technique and distinguish it from related techniques;
2. inspect a fictional artefact and identify observable indicators;
3. corroborate the artefact using a supplied, trusted reference;
4. choose a proportionate defensive response;
5. document evidence and escalate through a simulated incident workflow;
6. explain uncertainty and avoid overclaiming.

Each case should use the same four-stage pattern already documented for EnPhiSim: **inspect → independently verify → simulated response → debrief/handoff**. Provide hints, accessible text alternatives, a glossary, feedback explaining why distractors are unsafe, and a retry path. Do not expose hidden answers before the debrief.

### Safety boundary for all cases

- Use invented organisations, names, domains, telephone numbers, messages, screenshots and network records. Use reserved example domains such as `example.com` and clearly non-routable or synthetic indicators.
- Do not send email, SMS, direct messages or calls; do not register lookalike domains; do not create public fake login pages; do not collect passwords, MFA codes, session cookies, payment data or personal information.
- Do not resolve, visit, scan, probe, intercept or interact with real suspicious infrastructure.
- Do not provide deployable templates, payloads, evasion methods, credential-harvesting flows or instructions for compromising a network.
- Any “click”, “report”, “block”, “quarantine”, “disconnect” or “reset” control must be a local simulation with no external side effect.
- Record only the learner's selected response and the minimum progress metadata required. Never store raw user-entered credentials or message contents.

## Concept catalogue

### 1. Whaling
**Definition:** A highly targeted form of spear phishing aimed at senior executives, board members or other high-impact individuals. It is not defined by being large-scale; the defining feature is the target's seniority or influence.

**Learning focus:** Recognise authority pressure, confidentiality claims, unusual approvals, payment or data requests, and attempts to bypass normal controls.

**Fictional case:** A simulated finance team receives an urgent request apparently from a director to approve an unusual supplier change. The learner compares the request with the organisation's approval matrix and known contact directory.

**Defensive decision:** Pause the transaction, verify through a separately established channel, preserve the message and escalate under the payment-change procedure.

### 2. Website spoofing
**Definition:** A deceptive website that imitates a legitimate organisation, service or brand to mislead visitors. It may be used to solicit information or payments, but spoofing can also be used for misinformation or other deception.

**Learning focus:** Assess domain spelling, unexpected redirects shown in fictional evidence, mismatched organisation details, inconsistent page content and the limits of visual branding.

**Fictional case:** A mock browser capture resembles a familiar staff portal but its displayed address and supplied directory entry do not match.

**Defensive decision:** Do not enter information; use a known bookmark or independently obtained official address and report the suspected impersonation.

### 3. Email phishing
**Definition:** A deceptive email intended to persuade a recipient to disclose information, make a payment, open an unsafe attachment or take another action benefiting the sender.

**Learning focus:** Evaluate sender context, request plausibility, urgency, unexpected attachments, link-text/address mismatches and independent verification. Avoid relying on spelling errors alone.

**Fictional case:** A learner reviews a synthetic delivery-notification email and a safe text-only header summary.

**Defensive decision:** Avoid the requested action, report using the organisation's approved process and verify through an independent channel.

### 4. Voice phishing (vishing)
**Definition:** Social engineering conducted through voice calls or voicemail, often impersonating support staff, banks, officials or colleagues.

**Learning focus:** Recognise urgency, authority claims, requests for one-time codes, remote access, payment or secrecy. Caller ID and a familiar-sounding voice are not proof of identity.

**Fictional case:** A transcript of a simulated helpdesk call asks an employee to disclose a verification code.

**Defensive decision:** End the simulated interaction, never disclose authentication secrets, call back using a trusted directory number and report the attempt.

### 5. Social spam
**Definition:** Unwanted or repetitive social-platform content. It is not automatically phishing. It becomes phishing or social engineering when it uses deception to obtain information, money, access or another harmful action.

**Learning focus:** Distinguish nuisance spam, legitimate promotion, impersonation, malicious engagement bait and targeted deceptive requests.

**Fictional case:** A mock social feed contains repetitive promotional posts and one impersonated support account requesting private information.

**Defensive decision:** Classify accurately, avoid engaging with the deceptive account, report/block through the simulated platform controls and retain only necessary evidence.

### 6. Email spoofing
**Definition:** Forging or manipulating email identity information so a message appears to come from a different sender. Spoofing is a delivery/identity technique; it is not synonymous with phishing, although it can support phishing and business email compromise.

**Learning focus:** Understand the difference between display name, visible sender address, reply-to address and authentication results. Explain SPF, DKIM and DMARC at a conceptual defensive level.

**Fictional case:** A synthetic message displays a known supplier name but its supplied authentication summary and reply address are inconsistent.

**Defensive decision:** Treat the identity as unverified, confirm with the supplier using an established contact and send the evidence to the mail/security team.

### 7. DNS spoofing
**Definition:** Manipulation or falsification of DNS responses so a system is directed to an unintended destination. It is a network attack technique, not inherently a phishing message, but it can enable website impersonation or traffic redirection.

**Learning focus:** Understand name resolution, trusted resolvers, DNSSEC's role and limitations, certificate warnings, endpoint protection and incident indicators.

**Fictional case:** A synthetic resolver log and endpoint timeline show that a test workstation received an unexpected address for a fictional internal service.

**Defensive decision:** Stop using the affected path, report the discrepancy, preserve the provided logs and request investigation by authorised network staff. No live DNS changes or queries are performed.

### 8. Spear phishing
**Definition:** Phishing tailored to a particular person, role or organisation using contextual details to make a request credible. Whaling is a senior-targeted subset of spear phishing.

**Learning focus:** Recognise contextual personalisation, role-specific requests, unusual timing, data minimisation and the danger of assuming that a message is genuine because it contains accurate details.

**Fictional case:** A synthetic project update refers to a fictional team and asks the recipient to review an unexpected document.

**Defensive decision:** Verify the request and document through established channels; report suspicious targeted contact without forwarding it widely.

### 9. Business Email Compromise (BEC)
**Definition:** A fraud pattern in which an attacker impersonates or compromises a business email identity to influence payments, payroll, supplier details, confidential data or business processes. BEC may involve spoofing, account compromise or social engineering.

**Learning focus:** Detect changed bank details, unusual invoice instructions, payroll diversion requests, secrecy and process bypass. Separate identity assurance from transaction authorisation.

**Fictional case:** A simulated supplier sends a revised payment instruction inconsistent with the vendor master record.

**Defensive decision:** Freeze the simulated change, use dual approval and independently verified contact details, then escalate to finance and security.

### 10. HTTPS phishing
**Definition:** Phishing hosted on a site using HTTPS. HTTPS encrypts the connection to the site; it does not prove that the site or its operator is trustworthy.

**Learning focus:** Explain the distinction between transport encryption, certificate validity, domain identity and organisational legitimacy. Teach learners not to treat a padlock as a trust guarantee.

**Fictional case:** A mock browser panel shows a valid encrypted connection to a domain that is not the organisation's approved domain.

**Defensive decision:** Do not authenticate; navigate using a known official route and report the imitation.

### 11. Clone phishing
**Definition:** A deceptive message that imitates a legitimate, previously received message or notification, but substitutes or adds an unsafe link or attachment.

**Learning focus:** Compare the original and altered fictional artefacts, identify unexpected changes and verify whether a sender's follow-up is genuine.

**Fictional case:** Two synthetic versions of a routine document notification differ in destination and attachment metadata.

**Defensive decision:** Do not open the changed item; verify with the original sender through a separate channel and report the altered copy.

### 12. SMS phishing (smishing)
**Definition:** Phishing delivered by text message or similar mobile messaging channel.

**Learning focus:** Recognise delivery-fee, account-lock, parcel, payment and authentication pretexts; understand short links and sender labels are not identity proof.

**Fictional case:** A mock text claims a fictional parcel is held and requests an action on an unfamiliar site.

**Defensive decision:** Do not follow the message; check the service using its official app or independently obtained address and report the message.

### 13. Pop-up phishing
**Definition:** A deceptive pop-up or browser overlay that imitates a security warning, support alert, prize or account notice to pressure a user into an unsafe action.

**Learning focus:** Distinguish browser/application notifications from genuine operating-system security controls; recognise pressure tactics and requests for remote access or credentials.

**Fictional case:** A static mock browser screenshot displays an alarming support warning and a fictional phone number.

**Defensive decision:** Do not call or grant access; close the simulated overlay safely, use trusted support channels and report it.

### 14. Angler phishing
**Definition:** Social-media phishing in which a fake customer-support or brand account responds to a public complaint and attempts to move the conversation into a private channel or obtain sensitive information.

**Learning focus:** Verify account authenticity through official profiles, recognise unsolicited support replies and protect personal/account details.

**Fictional case:** A simulated complaint thread receives replies from a verified fictional support account and an unverified lookalike.

**Defensive decision:** Use the organisation's official support route; never share passwords, recovery codes or payment details in a social message.

### 15. Evil Twin Wi-Fi
**Definition:** A rogue wireless access point that imitates a legitimate Wi-Fi network. It is a wireless/network threat technique, not itself a phishing message, but it can support captive-portal deception or traffic interception.

**Learning focus:** Understand network identity, public Wi-Fi risk, certificate warnings, VPN limitations and the value of trusted network configuration.

**Fictional case:** A synthetic wireless inventory shows two similarly named access points with inconsistent ownership information.

**Defensive decision:** Do not join the unverified network; use an approved connection and report the suspicious access point to authorised network staff. No wireless scanning or interception is performed.

### 16. Image-based phishing
**Definition:** Deceptive content delivered primarily as an image, such as a screenshot or graphic containing a misleading prompt or destination. Images can obscure text from ordinary text-based inspection.

**Learning focus:** Inspect visual context, OCR limitations, embedded destination indicators in a safe static mock-up and accessibility considerations.

**Fictional case:** A mock invoice image contains an unexpected payment instruction that conflicts with the supplied vendor record.

**Defensive decision:** Verify the instruction through a trusted process; do not treat image content as authoritative.

### 17. Search-engine phishing
**Definition:** Deceptive pages or advertisements made discoverable through search results, often by impersonating a service or presenting a misleading destination.

**Learning focus:** Explain that search ranking and paid placement are not guarantees of legitimacy; inspect domain identity and use official bookmarks or trusted directories.

**Fictional case:** A mock search-results page includes an imitation support listing and an independently verified official result.

**Defensive decision:** Avoid the imitation and reach the service through a known official route; report the suspicious listing through the relevant platform.

### 18. Watering-hole attack
**Definition:** A targeted compromise or manipulation of a website frequently visited by a particular group, with the aim of exposing visitors to harmful content. It is a broader web-threat technique, not simply a phishing email.

**Learning focus:** Understand third-party website risk, software/update hygiene, web isolation, endpoint monitoring and incident correlation.

**Fictional case:** A synthetic SOC case links several endpoint alerts to visits to a fictional industry information site. No real site is named or accessed.

**Defensive decision:** Follow the organisation's incident process, preserve the supplied telemetry and ask authorised responders to assess affected endpoints.

### 19. Man-in-the-middle (MITM)
**Definition:** A broad class of attacks in which an intermediary positions itself between communicating parties and may observe or alter communications. It is not inherently phishing, though it can support credential interception or impersonation.

**Learning focus:** Explain secure-channel validation, certificate warnings, trusted networks, endpoint trust and why users must not bypass security warnings.

**Fictional case:** A pre-generated, synthetic connection timeline shows a certificate identity mismatch in a controlled training environment.

**Defensive decision:** Stop the simulated session, do not bypass the warning, use a trusted connection and escalate the evidence. No interception tooling or live traffic manipulation is included.

## Recommended additional concepts

These can be added as later cases after the initial 19 are reviewed:
- **QR-code phishing (quishing):** deceptive QR codes that direct users to an untrusted destination.
- **OAuth consent phishing:** deceptive requests for permissions to a legitimate identity application; teach permission review and revocation through an administrator-approved process.
- **MFA fatigue / push bombing:** repeated authentication prompts intended to pressure a user into approving one; teach deny/report and helpdesk escalation.
- **Adversary-in-the-middle phishing:** a sophisticated identity/session threat; keep the lesson conceptual and focused on phishing-resistant authentication, session protection and incident response.
- **Calendar-invitation phishing:** deceptive meeting invitations containing misleading links or requests.
- **Collaboration-platform phishing:** impersonation and deceptive file/share notifications in workplace chat tools.
- **Malvertising:** harmful or deceptive advertising; teach ad provenance and safe browsing.
- **Pharming:** redirection to an unintended destination; distinguish it from a message-based lure.
- **Deepfake-assisted impersonation:** synthetic voice/video used to increase credibility; teach out-of-band verification and dual control.
- **Tech-support scams:** fake support claims that pressure users into granting access or disclosing information.

## Assessment rubric

Assess decision quality, not whether a learner can reproduce attack mechanics:
- Correctly classifies the concept and identifies adjacent concepts.
- Identifies at least two observable indicators in the fictional evidence.
- Uses an independent trusted reference rather than trusting the message itself.
- Chooses a proportionate, safe response.
- Preserves relevant evidence without unnecessary disclosure.
- Produces a concise incident handoff with facts, uncertainty and next steps.

A score is a learning aid only. Do not describe completion as a professional certification or proof of real-world operational competence.

## Content governance

- Give each case a stable unique ID and a versioned source/reference list.
- Have a cybersecurity subject-matter reviewer check definitions and defensive recommendations.
- Review examples for accidental real personal data, active domains, real phone numbers, copied brand assets and unsafe instructions.
- Record content author, reviewer, review date and change history.
- Keep the existing catalogue and Supabase progress schema unchanged until a tested, additive implementation plan is approved.
