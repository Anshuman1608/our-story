import { access, readFile } from "node:fs/promises";
import { SITE_CONFIG } from "../src/config.js";

const checks = [];
const fail = (message) => checks.push({ ok: false, message });
const pass = (message) => checks.push({ ok: true, message });

const expectedIds = [
  "first-yes", "families-connect", "chennai-visit", "first-conversation",
  "families-meet-call", "messages-begin", "first-voice-call", "calls-continue",
  "journey-agra", "first-meeting", "engagement", "chapter-ahead",
];

if (SITE_CONFIG.MILESTONES.length === 12) pass("12 milestones are configured.");
else fail(`Expected 12 milestones; found ${SITE_CONFIG.MILESTONES.length}.`);

const actualIds = SITE_CONFIG.MILESTONES.map((item) => item.id);
if (actualIds.join("|") === expectedIds.join("|")) pass("Milestone order matches the supplied chronology.");
else fail("Milestone IDs or chronology do not match the supplied story.");

const birthday = SITE_CONFIG.MILESTONES.find((item) => item.id === "first-conversation");
if (birthday?.date === "16 August 2026" && /birthday/i.test(birthday.story) && /best birthday gift/i.test(birthday.story)) {
  pass("16 August first conversation is connected to the birthday and best birthday gift.");
} else fail("Birthday-first-conversation copy is missing or incorrect.");

const meeting = SITE_CONFIG.MILESTONES.find((item) => item.id === "first-meeting");
if (meeting?.date === "20 December 2026" && /Karchi Restaurant/i.test(meeting.story) && /Kamla Nagar/i.test(SITE_CONFIG.LOCATIONS.firstMeetingVenue) && /Agra/i.test(SITE_CONFIG.LOCATIONS.firstMeetingVenue)) {
  pass("20 December first meeting is tied to Karchi Restaurant, Kamla Nagar, Agra.");
} else fail("First-meeting date or venue is missing or incorrect.");

if (SITE_CONFIG.ENGAGEMENT_TARGET_ISO === "2027-01-30T00:00:00+05:30" && SITE_CONFIG.ENGAGEMENT_STATUS === "planned" && SITE_CONFIG.SHOW_ENGAGEMENT_COUNTDOWN === true) {
  pass("Engagement countdown target and planned defaults are correct.");
} else fail("Engagement countdown defaults have changed unexpectedly.");

if (SITE_CONFIG.FIRST_YES_DATE_LABEL === "13 July 2026") pass("13 July 2026 assumption remains centralised in config.");
else fail("First-yes date assumption is not the documented 13 July 2026 default.");

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const answerChoices = (html.match(/data-answer=/g) || []).length;
if (answerChoices === 2 && /data-answer="yes"/.test(html) && /data-answer="definitely"/.test(html)) pass("Opening screen has exactly two affirmative answer controls.");
else fail("Opening answer controls are missing or contain unexpected options.");

for (const asset of [
  SITE_CONFIG.CHARACTERS.first.portraitSrc,
  SITE_CONFIG.CHARACTERS.second.portraitSrc,
  SITE_CONFIG.CHARACTERS.coupleSrc,
  ...SITE_CONFIG.MILESTONES.map((item) => item.image),
]) {
  const relative = asset.replace(/^\.\//, "");
  try {
    await access(new URL(`../${relative}`, import.meta.url));
    await access(new URL(`../dist/${relative}`, import.meta.url));
    pass(`Local asset exists in source and dist: ${relative}`);
  } catch {
    fail(`Missing mascot or scene asset in source or dist: ${relative}`);
  }
}

for (const result of checks) {
  console.log(`${result.ok ? "PASS" : "FAIL"} ${result.message}`);
}
const failures = checks.filter((item) => !item.ok);
console.log(`\n${checks.length - failures.length}/${checks.length} static checks passed.`);
if (failures.length) process.exitCode = 1;
