# EnPhiSim — Preliminary UK Legal, Privacy and Academic-Ethics Review

**Review date:** 22 December 2026  
**Project context:** Student-developed defensive cybersecurity education application associated with a Teesside University project.  
**Status:** Preliminary issue-spotting document, not legal advice, a legal opinion, university approval or a certification of compliance.

## 1. Executive assessment

EnPhiSim's documented current practice mode has a relatively low-risk design direction: fictional walkthroughs, no live email/SMS/calls, no credential collection, no suspicious-link navigation and no live attack tooling. Those boundaries should remain explicit and be tested in the code and deployed service.

The principal legal and governance risks are not simply the existence of phishing lessons. They are:
1. collecting or using identifiable learner, participant or telemetry data without a documented lawful basis, transparency and retention plan;
2. conducting participant testing or research before the required university ethics review;
3. using real systems, people, domains or accounts without explicit authority;
4. reproducing third-party text, images, logos, datasets or code without permission or a suitable licence;
5. assuming that a student project can be openly licensed or commercialised without checking Teesside University's Student IP Policy and any project-specific agreements;
6. publishing claims about security, anonymity, AI, accuracy or certification that the implementation cannot substantiate.

**Current evidence limitation:** The repository README says the active application stores local progress by default and can optionally use Supabase anonymous authentication. It also says the legacy MongoDB/Express/ML research flow is separate and not used by the current practice app. These are repository statements, not a complete source-code, live-service or deployment audit.

## 2. UK legal and governance areas

### A. Computer Misuse Act 1990

The Computer Misuse Act is relevant whenever project work accesses, interferes with or tests computer systems. Section 1 concerns unauthorised access; other provisions address unauthorised acts such as impairing systems or enabling further offences.

**Project rule:** All exercises must run on synthetic artefacts or systems that EnPhiSim owns or is explicitly authorised to use. Do not test university, employer, public websites, third-party infrastructure, wireless networks, mailboxes or accounts without written, scoped permission from the system owner. A university assignment or educational purpose does not itself grant authorisation.

**Controls:**
- no real target scanning, exploitation, credential capture, interception, persistence or payload execution in the public application;
- no user-facing feature that instructs learners to test a real third-party target;
- if a future controlled lab is introduced, isolate it, document the owner, scope, dates, permitted actions, emergency contact and stop conditions, and obtain written approval before testing;
- keep the public educational application distinct from any offline research lab.

Official source: Computer Misuse Act 1990, section 1 — https://www.legislation.gov.uk/ukpga/1990/18/section/1

### B. UK GDPR and Data Protection Act 2018

A learner identifier, account identifier, IP address, device identifier, progress history or event log may be personal data where it relates to an identifiable person. Pseudonymised information remains personal data. “Anonymous sign-in” does not automatically mean the whole service is anonymous: hosting, authentication, analytics and security providers may process technical data.

**Likely data flows to map:**
- local browser storage and any identifiers stored there;
- Supabase Auth user ID and training-progress rows;
- Vercel hosting request logs and deployment analytics, if enabled;
- Cloudflare Turnstile challenge/anti-abuse processing;
- any optional browser AI or third-party AI provider;
- any future feedback, support, survey or research-participant collection.

**Controls:**
1. Create a data inventory: data item, purpose, source, location, recipient, retention period and deletion route.
2. Identify the controller and any processors for each flow. Do not assume a vendor's role; check the relevant service terms and configuration.
3. Identify and document the lawful basis for each purpose. Consent is not automatically the correct basis for every service operation; the university's research privacy notice may apply where the university is controller for university research.
4. Publish a clear privacy notice before collecting learner data. Explain purposes, lawful basis, recipients, international transfers (if any), retention, rights and contact route.
5. Minimise collection. Do not collect real message content, credentials, MFA codes, personal identifiers or free-text incident reports unless essential and approved.
6. Define retention and deletion, including backups and vendor logs where controllable.
7. Restrict access with least privilege, row-level security, secure key handling, appropriate logging and tested account isolation.
8. Complete a DPIA screening. If processing is likely to create a high risk to individuals, complete a DPIA before processing begins. Even where a full DPIA is not mandatory, a proportionate privacy-risk assessment is good practice.

The README describes an isolated Supabase progress table and RLS, but those claims need live verification in the chosen project. Do not use service-role keys in browser code. Do not assume a local SQL test proves live access control.

Official sources:
- UK data protection legislation — https://www.gov.uk/data-protection
- ICO data protection by design — https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/guide-to-accountability-and-governance/data-protection-by-design-and-by-default/
- ICO DPIA guidance — https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/guide-to-accountability-and-governance/data-protection-impact-assessments/

### C. Research ethics and human participants — Teesside University

A software demonstration is not automatically human-participant research. However, if you recruit people to test EnPhiSim, collect survey answers, observe their behaviour, record interviews, measure learning outcomes or use identifiable interaction data for a research report, you must check the university's ethics requirements before starting.

Teesside University's published principles prioritise participant dignity, rights, safety and wellbeing; informed and voluntary participation; confidentiality; and lawful handling, retention and disposal of data.

**Before any participant study:**
- ask your supervisor/module leader whether the activity is coursework evaluation, user testing or research requiring ethics review;
- obtain the required ethics approval before recruitment or data collection;
- provide an information sheet and consent process in accessible language;
- make participation voluntary and explain withdrawal arrangements and the withdrawal deadline;
- avoid deception, real phishing messages, real credential prompts and surprise tests;
- use fictional scenarios and collect the minimum data needed;
- define who can access the data, where it is stored, how long it is retained and how it will be destroyed;
- do not reuse coursework testing data for a new research or commercial purpose without approval.

Do not rely on a general statement that “this is only a university project” as a substitute for an ethics decision.

Teesside sources:
- Research ethics review and principles — https://www.tees.ac.uk/sections/research/support_ethics_principles.cfm
- Research ethics and integrity — https://www.tees.ac.uk/sections/research/support_ethics.cfm
- Research and personal data — https://www.tees.ac.uk/sections/research/personal_data.cfm
- Research enquiries — research@tees.ac.uk

### D. Privacy and Electronic Communications Regulations (PECR)

The current README says the practice application does not send email, SMS, voicemail or social messages. Keep that as a hard boundary.

If a future version sends simulated phishing emails, texts, calls or direct messages to real people, PECR and data-protection questions may arise, alongside university ethics, employment and organisational authorisation. Whether a particular message is direct marketing or another type of communication depends on its purpose and facts; do not assume all phishing simulations are automatically covered by, or exempt from, a particular PECR rule.

**Recommended approach:** Do not add live message delivery to this student project. Use an in-app fictional inbox and synthetic message artefacts. If real communications are ever proposed, obtain written advice and approval first.

If cookies or similar technologies are used for analytics or tracking, review PECR consent requirements for non-essential storage/access separately from the UK GDPR lawful-basis assessment.

ICO guidance:
- Electronic mail marketing — https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/electronic-and-telephone-marketing/electronic-mail-marketing/
- Electronic and telephone marketing — https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/electronic-and-telephone-marketing/

### E. Copyright, database rights and third-party materials

The Copyright, Designs and Patents Act 1988 protects qualifying original works, including software and written/visual material. Database rights may also be relevant. A source being publicly viewable online does not make it free to copy.

**Project controls:**
- write original fictional messages, scenario text, diagrams and screenshots;
- do not copy real phishing emails, commercial training content, vendor documentation, books, screenshots or images wholesale;
- use assets only where the licence permits the intended use, including public GitHub distribution and any future commercial use;
- keep an attribution and licence register for code, packages, datasets, fonts, icons, images and text;
- check dataset terms, provenance, redistribution rights and any personal-data content;
- use generic fictional branding rather than real company logos or copied login pages;
- do not upload confidential university, employer or third-party material to a public repository.

The repository currently reports no declared licence. Without a licence, do not assume that visitors may copy, modify or redistribute the project merely because the GitHub repository is public. Do not add an MIT, Apache or Creative Commons licence until ownership and permission are confirmed.

Sources:
- Copyright, Designs and Patents Act 1988 — https://www.legislation.gov.uk/ukpga/1988/48/section/1
- Teesside University student copyright guidance — https://libguides.tees.ac.uk/copyright/home

### F. Student intellectual property — Teesside University

Teesside University publishes an Intellectual Property (Staff & Students) Policy and provides an IP/commercialisation contact route. The precise ownership position can depend on the Student IP Policy, course/project terms, third-party contributions, funding, collaboration agreements and use of university resources.

Do not infer ownership solely from the fact that you wrote the code or that it is on your personal GitHub account.

**Before licensing, selling, transferring, open-sourcing or commercially launching EnPhiSim:**
- obtain the current Student IP Policy and read its exceptions;
- ask your supervisor/module leader whether any project agreement or sponsor terms apply;
- ask the University IP team to confirm the position in writing, especially if you intend to commercialise or license the work;
- keep a record of your own contributions and third-party contributions;
- check all dependencies, datasets and assets for compatible licences.

Teesside University's IP page says students/researchers can contact the IP team at **ip@tees.ac.uk**. The University page also explains its IP/commercialisation process: https://www.tees.ac.uk/sections/business/research/ipc.cfm

### G. Online Safety Act 2023 and service scope

Do not assume every educational website is automatically regulated in the same way. Applicability depends on the service's functionality, user-to-user features, content, audience and statutory scope. If EnPhiSim later adds public profiles, learner uploads, forums, direct messaging, sharing or other user-generated content, obtain a fresh scope assessment and build moderation, reporting and child-safety controls where required.

For the current fictional, non-interactive lesson model, focus first on privacy, security, accessibility and safe educational content. Reassess if user-to-user functionality is added.

Ofcom overview: https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/online-safety-rules-what-you-need-to-know

## 3. Project-specific legal and ethical risk register

| Risk | Current concern | Required treatment | Priority |
|---|---|---|---|
| Unauthorised testing | A lesson could be interpreted as permission to test real systems | Synthetic-only content; explicit authorisation boundary; no live target actions | Critical |
| Personal data in learner progress | Anonymous auth IDs and progress may still be personal data | Data map, lawful basis, privacy notice, retention and deletion | High |
| Participant research | User testing may become research involving people | Supervisor/ethics decision before recruitment or collection | High |
| Secrets and access control | Public client bundles or weak RLS could expose data | Public keys only in frontend; secret keys server-side; test RLS and logs | High |
| Copyright/licensing | Public repo currently has no licence; legacy datasets may have unclear provenance | Rights/attribution register; verify student IP; no licence until confirmed | High |
| Realistic phishing artefacts | Reproducing live brands, addresses or functional links can mislead or cause harm | Fictional identities, reserved domains, inert artefacts | High |
| AI claims | Optional browser AI or external services may change data flows | Describe accurately; disclose providers and processing; deterministic fallback | Medium |
| Accessibility | Simulated evidence may rely on colour/images alone | WCAG-informed keyboard, screen-reader, contrast and text alternatives | Medium |
| Security claims | Static audit is not a penetration test or compliance audit | Publish scope and limitations; avoid “fully secure/compliant” claims | Medium |
| Public user-generated content | Future uploads/chat can introduce abuse and moderation obligations | Reassess legal scope and safety controls before release | Medium |

## 4. Recommended minimum release controls

Before sharing EnPhiSim beyond a controlled academic demonstration:

- [ ] Confirm the project scope and permitted evaluation activities with the supervisor/module leader.
- [ ] Confirm the student IP position and whether public repository licensing is permitted.
- [ ] Keep all phishing content fictional and non-operational.
- [ ] Publish a privacy notice that accurately reflects the deployed configuration.
- [ ] Create a data inventory and retention/deletion schedule.
- [ ] Complete and retain a DPIA screening record; complete a full DPIA if indicated.
- [ ] Verify Supabase RLS and anonymous-auth behaviour in the actual target project using separate test accounts.
- [ ] Check Vercel, Supabase and Cloudflare settings and provider terms; do not expose secrets.
- [ ] Confirm no third-party analytics, tracking or AI transmission occurs without disclosure and appropriate configuration.
- [ ] Review accessibility, dependency vulnerabilities and application security.
- [ ] Maintain a third-party asset, code and dataset attribution/licence register.
- [ ] Add a clear educational-use disclaimer and a reporting/contact route.
- [ ] Keep test evidence, review dates and known limitations in the repository.

## 5. Suggested user-facing educational disclaimer

> EnPhiSim is an educational cybersecurity awareness and defensive decision-making simulator. All scenarios, identities and evidence are fictional and designed for safe learning. The application does not authorise testing of real systems, networks, accounts or people. Do not use information from the exercises to access, interfere with or deceive third parties. Follow your organisation's security policies and obtain explicit written authorisation before any real-world security testing. EnPhiSim is not a professional certification or a substitute for organisational security procedures.

This notice supports clear expectations but does not replace technical safeguards, university approval or legal compliance.

## 6. Questions to send to Teesside University

1. Does the current Student IP Policy give me ownership of this software and its new curriculum, and do any exceptions apply because it was developed as coursework or using university facilities?
2. May I keep the repository public, and may I add an open-source licence or later commercialise the project?
3. Does my planned evaluation require research ethics approval, and which review route applies before any participant recruitment or user testing?
4. Does the University act as data controller for any participant data collected through this project, and what privacy notice, lawful basis, retention and DMP requirements should I follow?
5. Are there restrictions on publishing project screenshots, university references, marks, logos, course materials or supervisor feedback?

## 7. Sources and review limitations

This review uses publicly available UK legislation, ICO guidance and Teesside University research/IP/copyright pages. It does not inspect every line of the deployed application, vendor contract, current Student IP Policy text, university module handbook, ethics application or hosting configuration. The legal position may change with new features, real participants, commercial use or changes in the data flow.

Revisit this document before adding real message delivery, external AI services, analytics, participant research, user uploads, public chat or live security testing.
