const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src/pages');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // Pattern: <div className="... flex-1 ..."> right before <ResponsiveContainer
  const newContent = content.replace(/(<div className="[^"]*flex-1[^"]*)(">\s*<ResponsiveContainer)/g, (match, p1, p2) => {
    if (!p1.includes("min-h-0")) {
      changed = true;
      return p1 + " min-h-0 min-w-0" + p2;
    }
    return match;
  });

  if (changed) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log("Fixed flex-1 Recharts containers in:", filePath);
  }
}

function traverse(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverse(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      processFile(fullPath);
    }
  }
}

traverse(pagesDir);
