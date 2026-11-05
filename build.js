const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// 1. Create dist directory
const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir);

// Helper to copy directory recursively
function copyFolderSync(from, to) {
  if (!fs.existsSync(to)) fs.mkdirSync(to);
  fs.readdirSync(from).forEach(element => {
    const stat = fs.lstatSync(path.join(from, element));
    if (stat.isFile()) {
      fs.copyFileSync(path.join(from, element), path.join(to, element));
    } else if (stat.isDirectory()) {
      copyFolderSync(path.join(from, element), path.join(to, element));
    }
  });
}

// Helper to get all files in a folder recursively
function getFiles(dir, files_ = []) {
  const files = fs.readdirSync(dir);
  for (const i in files) {
    const name = dir + '/' + files[i];
    if (fs.statSync(name).isDirectory()) {
      getFiles(name, files_);
    } else {
      files_.push(name);
    }
  }
  return files_;
}

console.log('Copying static assets...');
copyFolderSync(path.join(__dirname, 'assets'), path.join(distDir, 'assets'));
copyFolderSync(path.join(__dirname, 'css'), path.join(distDir, 'css'));
copyFolderSync(path.join(__dirname, 'js'), path.join(distDir, 'js'));

// Copy favicon and og-image to root dist folder for crawler/browser root-level fallback
if (fs.existsSync(path.join(__dirname, 'assets', 'favicon.ico'))) {
  fs.copyFileSync(path.join(__dirname, 'assets', 'favicon.ico'), path.join(distDir, 'favicon.ico'));
}
if (fs.existsSync(path.join(__dirname, 'assets', 'og-image.jpg'))) {
  fs.copyFileSync(path.join(__dirname, 'assets', 'og-image.jpg'), path.join(distDir, 'og-image.jpg'));
}

const isWin = process.platform === 'win32';
const cleanCssPath = path.join(__dirname, 'node_modules', '.bin', isWin ? 'cleancss.cmd' : 'cleancss');
const terserPath = path.join(__dirname, 'node_modules', '.bin', isWin ? 'terser.cmd' : 'terser');
const htmlMinPath = path.join(__dirname, 'node_modules', '.bin', isWin ? 'html-minifier-terser.cmd' : 'html-minifier-terser');

console.log('Minifying CSS files...');
const cssFiles = getFiles(path.join(distDir, 'css')).filter(f => f.endsWith('.css'));
cssFiles.forEach(file => {
  try {
    execSync(`"${cleanCssPath}" -o "${file}" "${file}"`);
  } catch (err) {
    console.error(`Failed to minify CSS: ${file}`, err);
  }
});

console.log('Minifying JS and JSON files...');
const jsFiles = getFiles(path.join(distDir, 'js')).filter(f => f.endsWith('.js'));
jsFiles.forEach(file => {
  try {
    execSync(`"${terserPath}" "${file}" --compress --mangle -o "${file}"`);
  } catch (err) {
    console.error(`Failed to minify JS: ${file}`, err);
  }
});

// Minify JSON files
const jsonFiles = getFiles(path.join(distDir, 'js')).filter(f => f.endsWith('.json'));
jsonFiles.forEach(file => {
  try {
    const raw = fs.readFileSync(file, 'utf8');
    const minified = JSON.stringify(JSON.parse(raw));
    fs.writeFileSync(file, minified, 'utf8');
  } catch (err) {
    console.error(`Failed to minify JSON: ${file}`, err);
  }
});

console.log('Minifying HTML files...');
const htmlPages = ['index.html', 'projects.html', 'gallery.html', '404.html'];
htmlPages.forEach(page => {
  const srcPath = path.join(__dirname, page);
  const distPath = path.join(distDir, page);
  if (!fs.existsSync(srcPath)) return;
  try {
    execSync(`"${htmlMinPath}" --collapse-whitespace --remove-comments --remove-redundant-attributes --use-short-doctype --minify-css true --minify-js true -o "${distPath}" "${srcPath}"`);
  } catch (err) {
    console.error(`Failed to minify ${page}, copying raw instead.`, err);
    fs.copyFileSync(srcPath, distPath);
  }
});

console.log('Build completed successfully inside /dist!');

