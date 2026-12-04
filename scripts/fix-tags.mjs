import fs from "fs";
const p = "c:/Users/INDU GROUP-2/Downloads/allmark/src/components/common/HomepageDiscoveryHighlights.tsx";
let c = fs.readFileSync(p, "utf8");
c = c.replace(
  `          <span className="rounded-full bg-[#4b86f6] px-2 py-0.5 text-[10px] font-bold text-white">Go</span>\n        </motion.div>`,
  `          <span className="rounded-full bg-[#4b86f6] px-2 py-0.5 text-[10px] font-bold text-white">Go</span>\n        </div>`,
);
c = c.replace(
  `              <MapPin className="size-3.5" />\n            </motion.div>`,
  `              <MapPin className="size-3.5" />\n            </div>`,
);
c = c.replace(
  `        ))}\n      </motion.div>\n      <motion.div\n        className="absolute left-3 top-3`,
  `        ))}\n      </div>\n      <motion.div\n        className="absolute left-3 top-3`,
);
c = c.replace(
  `        <Phone className="size-4" />\n      </motion.div>\n      <motion.div\n        className="absolute bottom-3 left-3`,
  `        <Phone className="size-4" />\n      </motion.div>\n      <motion.div\n        className="absolute bottom-3 left-3`,
);
c = c.replace(
  `          />\n        </motion.div>\n\n        <motion.div\n          className="relative flex flex-col gap-6`,
  `          />\n        </div>\n\n        <motion.div\n          className="relative flex flex-col gap-6`,
);
fs.writeFileSync(p, c);
console.log("ok");
