# linklenss
LinkLens: plain-language phishing link checker
Overview

LinkLens is a free, single-page website that helps people check suspicious links and downloaded files before opening them. It is aimed at links received through Instagram, WhatsApp, X or SMS. It explains risks in simple English, and link and file checks run inside the browser.

Look and feel

The design has a bold, comic-like style, with an off-white paper background, black lines and heavy headings. Green, amber and red show safe, caution and danger. It has animations and layouts for smaller screens, and reduces motion for users who prefer that.

Sections, from top to bottom

1. Header. It shows the LinkLens logo and links to Checker, File scanner, Examples, Spot the fake, Stay safe, How it works, History and Account.

2. Link checker. The headline reads "Check a sketchy link before you tap it." You paste a link and press Check link, or try one of three sample buttons. The result shows:

a risk score out of 100 and a verdict: Looks Normal, Be Careful or Likely a Scam
the real domain
a "Link X-Ray" that splits the address into its parts
a score for each part, the warnings found and what to do next

The checker looks for HTTP, raw IP addresses, the @ trick, copied brand names, unusual domain endings, shortened links, bait words and hidden redirects.

3. Social media traps. Sixteen sample messages show common scams, plus one normal link. Clicking one puts its link into the checker.

4. File scanner. You can inspect a file up to 25 MB. It checks the extension, the file's actual type, mismatches between the two, suspicious script patterns, randomness of the data and empty files. It is not a full antivirus and does not open ZIP files or other archives.

5. File examples. Eleven harmless samples demonstrate the scanner, such as a fake invoice image and a double-extension file (invoice.pdf.exe).

6. Visual field guide. Three picture cards say to read the real domain, check the full filename and verify through a trusted route.

7. Stay safe online. Six tips cover domains, urgency, official apps, passwords, downloads and HTTPS. A box explains what to do if you already clicked or entered a password.

8. How it works. Four steps: read the address, look for warning signs, score it and choose a safer action.

9. Spot the fake. A quiz where you pick the scam link from two options and get an explanation and score.

10. Recent checks. The last 15 checked links are saved in the browser. You can reopen them or clear the list.

11. Account. With the current empty settings, you can only save a local display name. If Supabase (an online database service) is configured, users can sign up, sign in, reset passwords and sync history across devices.

12. Footer. It explains privacy and warns that a low score does not prove something is safe.

Technology

It uses HTML, CSS and plain JavaScript, with optional Supabase for accounts. Database rules limit each user to their own history.

Problems to fix before sharing it
Some scam examples are rated wrongly. The Netflix, Job Offer and Crypto Investment samples score 20, so the checker says "Looks Normal". Banking Text and Telegram show "Be Careful" although their cards say "Likely a scam".
A real site is flagged. www.amazon.co.uk scores 44, "Be Careful".
The quiz text is inaccurate. It promises five shuffled questions, but there are three in a fixed order.
