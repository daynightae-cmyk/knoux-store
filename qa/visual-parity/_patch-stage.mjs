import fs from "node:fs";
const p = "src/components/build/providers/ProviderStage.tsx";
let s = fs.readFileSync(p, "utf8");
const rep = (a, b) => { if (!s.includes(a)) { console.log("MISS:", a.slice(0, 60)); return; } s = s.replace(a, b); };
rep("    return () => controller.abort();\n  }, [session.authenticated]);", "    return () => controller.abort();\n  }, [canRead]);");
rep("      if (!session.authenticated) {\n        setMessage('تسجيل الدخول مطلوب لإدارة المزوّدين والمفاتيح.');", "      if (!canRead) {\n        setMessage('تسجيل الدخول مطلوب لإدارة المزوّدين والمفاتيح.');");
rep("    [profile, session.authenticated],\n  );", "    [profile, canRead],\n  );");
rep("{session.authenticated\n", "{canRead\n");
fs.writeFileSync(p, s);
