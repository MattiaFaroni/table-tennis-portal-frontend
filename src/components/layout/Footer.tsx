import packageJson from "../../../package.json";

const currentYear = new Date().getFullYear();

export function Footer() {
  return (
    <footer
      data-app-footer
      className="py-2.5 text-center text-xs text-white/40"
    >
      <div className="mx-auto max-w-310 px-4 sm:px-6 lg:px-8">
        © {currentYear} Table Tennis Portal · Made by Mattia Faroni ·{" "}
        <a
          href="https://github.com/MattiaFaroni"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-white/70 transition-colors hover:text-white"
          aria-label="Mattia Faroni on GitHub"
        >
          GitHub
        </a>{" "}
        · v{packageJson.version}
      </div>
    </footer>
  );
}
