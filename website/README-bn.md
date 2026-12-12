# GitHub Pages-এ DoodleNest Whiteboard চালু করার বাংলা নির্দেশনা

`website/` ডিরেক্টরিটি সরাসরি প্রকাশের জন্য তৈরি। এটি অ্যাপ ও ফন্টসহ একটিমাত্র `index.html`; আলাদা build, Node.js, `node_modules`, API key বা বাহ্যিক CDN লাগে না। `DoodleNest-Whiteboard-Pages.zip` খুললে Pages-এ upload করার ফাইলগুলো সরাসরি archive root-এ পাওয়া যায়।

## GitHub দিয়ে প্রকাশ

1. আগে পুরোনো DoodleNest-এ **Notebook menu → Download backup** দিয়ে `.inkflow` ফাইলটি নিরাপদে রাখুন। নতুন website-এর browser storage আলাদা থাকবে; পুরোনো নোট স্বয়ংক্রিয়ভাবে সেখানে যাবে না।
2. GitHub-এ সাইন ইন করে [DoodleNest-Whiteboard repository](https://github.com/MaksBloxX/DoodleNest-Whiteboard) খুলুন। Repository name আগেই ঠিক আছে; নতুন repo বানানোর দরকার নেই।
3. **শুধু website প্রকাশ:** `DoodleNest-Whiteboard-Pages.zip` extract করুন, তারপর ভেতরের `index.html`, `.nojekyll`, `THIRD-PARTY-NOTICES.txt` repository root-এ upload করুন। ZIP-টি সরাসরি GitHub-এ file হিসেবে দেবেন না। **এক repo-তে সব রাখতে:** `DoodleNest-Whiteboard-Complete.zip` extract করে ভেতরের project files repository root-এ upload করুন; এতে root-এ source, deploy-এর জন্য `website/`, GitHub Pages-এর `docs/` এবং download/Release-এর `release/` থাকবে।
4. `.nojekyll` ফাইলটি optional; দিলে Pages-এর জন্য ভালো। GitHub upload-এর ফাইল তালিকায় এটি না দেখালে repository-তে **Add file → Create new file** খুলে ফাইলের নামে `.nojekyll` লিখে, ফাঁকা রেখে **Commit changes** করুন।
5. static-only উপায় হলে `index.html` অবশ্যই repository root-এ থাকবে, nested folder-এ নয়। **Commit changes** চাপুন।
6. repository-তে **Settings → Pages** খুলুন। **Build and deployment → Source**-এ **Deploy from a branch** নির্বাচন করুন; static-only upload হলে branch `main`, folder `/(root)` বেছে **Save** চাপুন। Full-source upload হলে branch `main`, folder `/docs` বেছে **Save** চাপুন।
7. deployment শেষ হলে Settings → Pages-এ দেখানো URL খুলুন। এই repository-র expected address হলো `https://maksbloxx.github.io/DoodleNest-Whiteboard/`। নতুন commit এলে GitHub আবার deploy করবে; প্রথমবার প্রকাশ হতে কিছুক্ষণ লাগতে পারে।

## GitHub পরিচিতি ও issue report

Repository: [github.com/MaksBloxX/DoodleNest-Whiteboard](https://github.com/MaksBloxX/DoodleNest-Whiteboard)। Website-এর **Report an issue on GitHub** লিংক: [নতুন issue খুলুন](https://github.com/MaksBloxX/DoodleNest-Whiteboard/issues/new)। GitHub About-এর জন্য প্রস্তাবিত description ও topic tags `GITHUB-SETUP.md`-এ আছে। About/Topics ও Pages Settings আপনাকে GitHub-এ একবার save করতে হবে।

## কোন ফাইলটি কোথায়?

- সরাসরি local browser-এ পরীক্ষা: `website/index.html` অথবা `DoodleNest-Whiteboard.html`।
- GitHub **Upload files**: website folder-এর _ভেতরের_ HTML এবং `THIRD-PARTY-NOTICES.txt`; repository root-এ।
- একই upload-এর জন্য তৈরি ZIP: `DoodleNest-Whiteboard-Pages.zip` extract করে ভেতরের files root-এ দিন। ZIP-এর ভেতরে root-এ `index.html`, `.nojekyll` ও license notices আছে।

আপনার repository আগে থেকেই আছে; এই প্যাকেজে About description/topics ও deploy settings-এর নির্দেশনাও আছে। তবে এই workspace থেকে আপনার GitHub account-এ file push বা Pages setting save করা হয়নি—উপরের একবারের upload ও সেটিং আপনার account থেকেই করতে হবে।
