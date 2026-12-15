// Static FAQ context handed to the chatbot together with live notices.
export const FAQ = `
UNIVERSITY: Aldermoor University (fictional). Portal sections: Dashboard, Profile, Results, Re-examination, Payments, Notices, Support, Photocopy, Revaluation.

GRADING: Marks are out of 100. O = 90+ (10 points), A+ = 80-89 (9), A = 70-79 (8), B+ = 60-69 (7), B = 50-59 (6), C = 40-49 (5), F = below 40 (0, fail). The pass mark in every subject is 40.
SGPA = credit-weighted average of grade points in one semester. CGPA = credit-weighted average across all published semesters.
Only results that the examination office has published are visible in the portal.

RE-EXAMINATION: Students who failed a subject can register for a re-examination from Portal > Re-examination. Steps: (1) tick the failed subjects, (2) review the summary, (3) pay the fee on the payment page, (4) the registration is confirmed and a reference number (REX-...) is issued. Fee: Rs 1,500 per subject. A subject can be registered only once. If payment fails, the registration stays pending and the student can retry from the same page.
PAYMENTS: The portal uses a simulated payment gateway for this demonstration; no real money moves and no card details are collected. Receipts are available under Payments for successful transactions.
PHOTOCOPY OF ANSWER SCRIPT: Rs 500 per subject, apply from Portal > Photocopy, only for published results.
REVALUATION: Rs 1,000 per subject, apply from Portal > Revaluation, only for published results. One application per subject.
SUPPORT: Raise a ticket from Portal > Support with a category, subject and description. Status moves open > in progress > resolved. Students can reply while the conversation continues.
PROFILE: Students can update phone number and address. Name, programme and other academic details are changed only by the university office.
PASSWORD: Use "Forgot password" on the login page. A reset link is sent to the email address registered with the university.
`.trim();
