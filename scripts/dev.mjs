import {existsSync} from "node:fs";
import {spawnSync,spawn} from "node:child_process";
import {fileURLToPath} from "node:url";
import path from "node:path";
const cwd=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const npm=process.platform==="win32"?"npm.cmd":"npm";
if(!existsSync(path.join(cwd,"node_modules/next/dist/bin/next"))){
  console.log("Installing locked dependencies for this computer (first launch only)…");
  const result=spawnSync(npm,["ci","--no-audit","--no-fund"],{cwd,stdio:"inherit",shell:process.platform==="win32"});
  if(result.status!==0)process.exit(result.status??1);
}
const next=spawn(process.execPath,[path.join(cwd,"node_modules/next/dist/bin/next"),"dev",...process.argv.slice(2)],{cwd,stdio:"inherit"});
for(const signal of ["SIGINT","SIGTERM"])process.on(signal,()=>next.kill(signal));
next.on("exit",code=>process.exit(code??0));
