// Publish dist/ to the gh-pages branch of this repository's `origin` (GitHub Pages serves that branch).
import { execSync } from "node:child_process";
import { copyFileSync, writeFileSync, rmSync } from "node:fs";
const sh = (c, cwd = ".") => execSync(c, { cwd, stdio: "inherit" });
const origin = execSync("git remote get-url origin").toString().trim();
writeFileSync("dist/.nojekyll", "");               // serve files as-is (no Jekyll processing)
copyFileSync("dist/index.html", "dist/404.html");   // any unknown path falls back to the app
rmSync("dist/.git", { recursive: true, force: true });
sh("git init -q -b gh-pages", "dist");
sh("git add -A", "dist");
sh('git -c user.name="Road to Doom deploy" -c user.email="deploy@users.noreply.github.com" commit -q -m "Deploy"', "dist");
sh(`git push -q -f ${origin} gh-pages`, "dist");
rmSync("dist/.git", { recursive: true, force: true });
console.log("Published to gh-pages.");
