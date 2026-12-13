# Security Policy

**Project:** KNOuX Store  
**Repository:** https://github.com/daynightae-cmyk/knoux-store  
**Public website:** https://knoux.store/  
**Last reviewed:** 2026-12-13

KNOuX takes the security of its source code, public services, and users' data seriously. We welcome good-faith reports that help us identify and resolve security vulnerabilities.

Please read this policy before conducting security testing or sharing vulnerability details.

## Supported Versions

| Version or branch | Security update policy |
| --- | --- |
| `main` | The actively maintained development line. Security fixes are applied here as appropriate. |
| Latest stable release explicitly designated as supported | Security fixes may be issued for that release when technically feasible. Check its release notes for its support status. |
| Older releases, prereleases, unmaintained branches, and forks | No ongoing security support is guaranteed. Upgrade to the current maintained code line where possible. |

KNOuX Store does not currently publish a fixed release-support window, end-of-life calendar, or guaranteed security backport schedule. A version must not be assumed to be supported merely because a tag, branch, or downloadable artifact exists.

## Reporting a Vulnerability

**Please do not report suspected vulnerabilities through public GitHub Issues, Discussions, comments, or pull requests.** Public disclosure can put users and systems at risk before a fix is available.

### Preferred: GitHub private vulnerability reporting

Where private vulnerability reporting is enabled for this repository, use the repository's **Security → Advisories → Report a vulnerability** flow. This provides a private channel for sharing the report with maintainers.

The availability of this control depends on a repository security setting. If GitHub does not show the **Report a vulnerability** option, use the fallback contact below; do not post vulnerability details publicly.

### Fallback contact

Email **admin@knoux.store** with the subject:

`KNOuX Store — Confidential Security Report`

This is the published KNOuX corporate contact, not a separately advertised security-response mailbox. Start with a concise, non-sensitive summary and request a private follow-up channel before sending sensitive proof-of-concept material. Do not email passwords, API keys, access tokens, private keys, customer records, or other people's personal information.

No public PGP key or dedicated security mailbox is currently published. Do not assume that an ordinary email message is end-to-end encrypted.

### Include enough detail to reproduce and assess the issue

Please provide, where applicable:

- A concise summary and the suspected vulnerability type.
- The affected URL, API route, component, file, or dependency.
- The affected version, branch, commit SHA, and relevant environment.
- Clear, minimal reproduction steps and the expected versus actual behavior.
- A proof of concept that demonstrates impact without accessing or changing other users' data.
- The realistic security impact, prerequisites, and any limitations you observed.
- Your preferred contact method and a reasonable way for us to ask follow-up questions.

Please redact secrets, session cookies, authorization headers, personal data, and unrelated system information from logs and screenshots.

## Scope and Testing Boundaries

This policy covers security issues in:

- The code and configuration maintained in this repository.
- The KNOuX Store website and application endpoints that are operated by KNOuX and are clearly part of this project.

A feature being linked from the website does not make its provider, hosting platform, identity provider, payment processor, registrar, or other third-party system part of this project's testing scope. Report issues in third-party products to their respective owners.

Only test systems and accounts that you own or are explicitly authorized to test. Do not perform testing that could affect other users or the availability, integrity, or confidentiality of production services.

## Researcher Guidelines

When conducting good-faith research:

1. Use the minimum testing necessary to establish that a vulnerability exists.
2. Do not access, modify, delete, retain, or disclose data belonging to other users.
3. Do not disrupt services, degrade availability, conduct denial-of-service testing, or run high-volume automated scans against production.
4. Do not use phishing, social engineering, physical intrusion, credential theft, or persistence techniques.
5. Do not pivot from the reported issue into unrelated systems, accounts, infrastructure, or third-party services.
6. If you unexpectedly encounter another person's data or gain access beyond what is necessary to verify the issue, stop testing, do not inspect or copy the data, and report what happened promptly.
7. Keep vulnerability details private while we investigate and coordinate a fix. Do not publish exploit details, proof-of-concept code, or information that could identify affected users before a coordinated disclosure is agreed.

A report does not authorize testing beyond the boundaries above. This policy does not grant permission to access systems or data that you are not otherwise authorized to access.

## Triage and Disclosure

We will make reasonable efforts to:

- Review reports in good faith and ask for clarification when necessary.
- Validate the issue and assess its severity, exploitability, and affected components.
- Prioritize remediation according to risk, practical impact, and engineering constraints.
- Coordinate with the reporter on a suitable disclosure approach after a fix or mitigation is available.

There is currently **no guaranteed acknowledgement time, remediation deadline, or public bug-bounty program**. We will not promise a particular response or fix date through this policy. Timelines may depend on severity, reproducibility, upstream dependencies, and the complexity of a safe remediation.

We ask reporters to avoid public disclosure until the issue has been assessed and a coordinated disclosure plan has been agreed. We will consider reasonable disclosure requests and relevant safety concerns in that discussion.

## Recognition and Rewards

KNOuX Store does not currently operate a public paid bug-bounty program. A report does not create an entitlement to payment, a service credit, or another reward. We may acknowledge helpful research where appropriate and with the reporter's consent.

## Non-Security Issues

For ordinary bugs, feature requests, and documentation corrections that do not expose a security vulnerability, use the repository's regular GitHub issue workflow. Do not include secrets, personal information, or exploit details in a public issue.

---

Thank you for helping keep KNOuX Store and its users safer.

**KNOuX — Engineering Digital Systems**  
https://knoux.store/  
admin@knoux.store
