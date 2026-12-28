# Billie Eilish research dataset

Compiled for the EilishTV fan archive. Data is current as of 2026-12-28. Every entry has a `source` URL. Fields that could not be confirmed are `null`, and the entry is marked `"confidence": "unverified"` or `"partial"`.

Confidence values:
- `verified`: the claim was seen in a fetched or searched primary or reputable source.
- `partial`: the date or detail is inferred, or taken from a secondary summary (often Wikipedia).
- `unverified`: no source confirms the field, or the entry is a placeholder.

## Files and counts

| File | Items | Notes |
|---|---|---|
| `interviews.json` | 31 | All Vanity Fair "Same Interview" entries (2017 to 2026, including the unreleased 2023 session and the unconfirmed 2025 slot), the Oct 3 2024 career-timeline video, Zane Lowe (Apple Music) episodes, SNL and TV appearances, and print features. |
| `shows.json` | 22 | Headline tours (2017 to 2025), the 2026 status entry, festivals (Coachella, Glastonbury, Lollapalooza Berlin, Corona Capital), one-off shows and announced 2027 festival headlines. |
| `timeline.json` | 91 | Life, music, film, tour, award and press events from birth (2001-12-18) to 2026-11-18. |
| `news.json` | 20 | Items from 2024 to 2026, with URL and outlet. |
| `videos.json` | 35 | Music videos, lyric videos, live clips and one film clip. 28 entries have a YouTube ID seen in a source. |

## Key findings

- Born 2001-12-18 in Los Angeles. The debut EP *Don't Smile at Me* came out 2017-08-11, and the debut album *When We All Fall Asleep, Where Do We Go?* on 2019-03-29.
- Grammys: 10 total (Wikipedia and LA Times, Feb 2026). Five in 2020, two in 2021, two in 2024, and Song of the Year for "Wildflower" in 2026 (her third Song of the Year, a category record).
- Oscars: Best Original Song for "No Time to Die" (2022) and "What Was I Made For?" (2024). She is the youngest two-time winner.
- Tours: When We All Fall Asleep (2019, 66 shows), Happier Than Ever, The World Tour (2022 to 2023, 88 shows) and Hit Me Hard and Soft: The Tour (2024-09-29 to 2025-11-23, 106 shows, $276.6M gross per Wikipedia).
- 2026: the 3D concert film *Billie Eilish – Hit Me Hard and Soft: The Tour (Live in 3D)* was released 2026-05-08, and the live album on 2026-05-01. Glastonbury 2027 headline announced 2026-11-18. No 2026 headline tour was found.
- Vanity Fair "Same Interview": filmed on 18 October every year. The tenth installment was released 2026-12-08.

## Gaps (unverified or missing fields)

1. **2017 original Vanity Fair session**: no YouTube ID or standalone video page found. The 2018 video describes the 2017 meeting. The "73 Questions" timing in Wikipedia (July 2018) conflicts with the Nov 2018 release date.
2. **2025 Vanity Fair session**: no public release found. Status is unverified (the 2026 video is the tenth, which implies one missing year).
3. **2023 Vanity Fair session**: filmed but not released; no video exists.
4. **Oct 3 2024 Vanity Fair career timeline**: confirmed as a video, but no YouTube ID was found.
5. **Early tours** (Don't Smile at Me, Where's My Mind, 1 by 1, Where Do We Go?): venues and exact dates are mostly unverified. `setlist_source` is null for most of them.
6. **Setlist.fm**: only one setlist URL (Corona Capital 2019) was seen. The rest of the setlist sources point to Wikipedia.
7. **Golden Globes (two)**: years and categories are not verified.
8. **Oscar and Grammy ceremony dates**: years are confirmed, exact dates are not.
9. **Music video IDs missing**: "Lovely" (with Khalid), "Male Fantasy", "WILDFLOWER", "Six Feet Under" (2016 homemade video), "Bored" (2017), "Guess" (Charli XCX remix), and the official 2024 "Hit Me Hard and Soft" trailer.
10. **SNL "i love you" (2019)**: two sources give different YouTube IDs, so it is not listed.
11. **Zane Lowe July 2022 interview**: cited by Wikipedia but not in the zanelowe.com listing checked. The Beats 1 "Up Next" interview (Sept 2017) has no exact date.
12. **2026 tour**: a German article (2026-08-12) claimed arena dates in Berlin, Cologne and Munich. It is not corroborated by Ticketmaster or Grand Circle and was excluded.
13. **Film release date conflict**: Wikipedia and Deadline say 2026-05-08. A Toursetlist article said 2026-03-20. The May date was used.
14. **Swarm** premiere and **Barbie** film release dates are only given as years.
15. **Chicken Shop Date**, **CBeebies bedtime story** and **me and dad podcast**: only years are known.

## Sources used

- Wikipedia: Billie Eilish; Hit Me Hard and Soft: The Tour; Happier Than Ever, The World Tour; When We All Fall Asleep Tour; Happier Than Ever: A Love Letter to Los Angeles; List of Billie Eilish live performances.
- Vanity Fair: YouTube channel videos and article pages.
- Apple Music / zanelowe.com/podcasts.
- Official YouTube channel (BillieEilishVEVO) pages seen in search results.
- Billboard, Pitchfork, NME, NPR, NYT, LA Times, Grammy.com, setlist.fm (one page), IQ Magazine, The Guardian, BBC News topic page, E! Online, Boston Globe, USA Today.
