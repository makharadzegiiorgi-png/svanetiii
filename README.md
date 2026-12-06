# სვანეთი — გეოგრაფიული ატლასი (VS Code პროექტი)

ეს არის React, TypeScript, Tailwind CSS, Motion და Three.js ბაზაზე აწყობილი სრული ვებ-პროექტი, რომელიც შეგიძლიათ გახსნათ და გაუშვათ პირდაპირ **VS Code**-ში.

## გაშვების ინსტრუქცია VS Code-ში

1. გახსენით პროექტის საქაღალდე VS Code-ში (`File → Open Folder`).
2. გახსენით ტერმინალი (`Ctrl + ~` ან `Terminal → New Terminal`).
3. დააინსტალირეთ დამოკიდებულებები:
   ```bash
   npm install
   ```
4. გაუშვით ლოკალური სერვერი:
   ```bash
   npm run dev
   ```
5. ბრაუზერში გახსენით მითითებული მისამართი (ჩვეულებრივ `http://localhost:3000`).

## პროექტის სტრუქტურა

- `index.html` — საბაზისო HTML დოკუმენტი და ქართული ფონტები (`Noto Serif Georgian`, `Noto Sans Georgian`)
- `src/main.tsx` — აპლიკაციის შესასვლელი წერტილი და ჩაშენებული ქართული ფონტების იმპორტი
- `src/App.tsx` — მრავალგვერდიანი ნავიგაცია, ანიმირებული გადასვლები და თითოეული გვერდის დაბლარული ფონი
- `src/data/svanetiContent.ts` — სვანეთის გეოგრაფიული თავები, მეტრიკები და 3D კოორდინატები
- `src/components/SvanetiTerrain3D.tsx` — ინტერაქტიული 3D Three.js რელიეფი (შხარა, უშბა, ენგური, სვანური კოშკები)
- `src/components/HeroSection.tsx` — მთავარი გვერდი და თავების სარჩევი
- `src/components/ChapterSection.tsx` — თითოეული გეოგრაფიული თავის გვერდი ბლარითა და 3D-დახრის ფოტოებით
- `src/components/ElevationProfileStrip.tsx` — ჰიფსომეტრიული სიმაღლებრივი ჭრილის ანიმირებული  დიაგრამა
