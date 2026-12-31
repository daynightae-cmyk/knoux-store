import fs from "node:fs";
const files = [
  "src/components/growth/content/ContentScene.tsx",
  "src/components/growth/google-ads/GoogleAdsScene.tsx",
  "src/components/growth/meta-ads/MetaAdsScene.tsx",
  "src/components/growth/social/SocialScene.tsx",
];
for (const f of files) {
  let s = fs.readFileSync(f, "utf8");
  const before = s;
  s = s.replace(/t\('([^'\\]*)\\'s ([^']*)'\)/g, (m, a, b) => 't("' + a + "'s " + b + '")');
  if (s !== before) { fs.writeFileSync(f, s); console.log("fixed", f); }
  else console.log("unchanged", f);
}
