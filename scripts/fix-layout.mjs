import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const filePath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../src/views/AdminDashboard.tsx");
let c = fs.readFileSync(filePath, "utf8");

c = c.replace(/<\/?motion\.div/g, (m) => m.replace("motion.", ""));

const start = c.indexOf("PLACEHOLDER_REMOVE");
const end = c.indexOf('          <motion.div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">', start + 1);
if (start !== -1 && end !== -1) {
  c = c.slice(0, start) + c.slice(end);
}

c = c.replace(
  `        </div>
      </section>
    </div>
  );
}`,
  `      </div>
    </AdminDashboardShell>
  );
}`,
);

c = c.replace(/motion\.motion.div/g, "div");

fs.writeFileSync(filePath, c);
console.log("fixed");
