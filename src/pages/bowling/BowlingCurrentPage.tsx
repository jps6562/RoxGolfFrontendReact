import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { PortableText, type PortableTextComponents } from '@portabletext/react'
import type { PortableTextBlock } from '@portabletext/types'
import Card from '@/components/layout/Card'
import SectionLabel from '@/components/layout/SectionLabel'
import { client, urlFor } from '@/sanity/client'

const CURRENT_SEASON = '2026-2027'

// ── Shared styled primitives ──────────────────────────────────────────────────

const H3 = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-[0.95rem] font-bold text-rox-green uppercase tracking-wider mb-3">{children}</h3>
)
const P = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <p className={`text-[0.9rem] text-rox-text2 leading-relaxed mb-2.5 last:mb-0 ${className ?? ''}`}>{children}</p>
)
const RLI = ({ children }: { children: React.ReactNode }) => (
  <li className="bg-[#F5FAF6] rounded-rox-sm px-3 py-2.5 text-[0.87rem] text-rox-text2 leading-snug border-l-2 border-rox-border">
    {children}
  </li>
)
const RL = ({ children }: { children: React.ReactNode }) => (
  <ul className="flex flex-col gap-1.5 mt-1.5 list-none p-0">{children}</ul>
)
const Callout = ({ children }: { children: React.ReactNode }) => (
  <strong className="text-rox-red font-semibold">{children}</strong>
)

// ── Portable text component map (maps Sanity blocks → styled components) ─────

const ptComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <P>{children}</P>,
    h4: ({ children }) => (
      <p className="font-semibold text-rox-text1 text-[0.9rem] mt-3 mb-1.5">{children}</p>
    ),
    blockquote: ({ children }) => (
      <p className="mt-2.5 text-[0.82rem] text-rox-text3 italic">{children}</p>
    ),
  },
  list: {
    bullet: ({ children }) => <RL>{children}</RL>,
  },
  listItem: {
    bullet: ({ children }) => <RLI>{children}</RLI>,
  },
  marks: {
    highlight: ({ children }) => <Callout>{children}</Callout>,
  },
}

// ── Sanity data fetching ──────────────────────────────────────────────────────

interface SeasonSection {
  _id: string
  sectionKey: string
  title?: string
  order: number
  highlight?: boolean
  body: PortableTextBlock[]
}

interface ScoreImage {
  _id: string
  label?: string
  image: { asset: { _ref: string } }
  caption?: string
  publishedAt?: string
}

function useSeasonSections(season: string) {
  return useQuery({
    queryKey: ['bowlingSeasonSection', season],
    queryFn: () =>
      client.fetch<SeasonSection[]>(
        `*[_type == "bowlingSeasonSection" && season == $season] | order(order asc)`,
        { season }
      ),
  })
}

function useCurrentStandingsImage() {
  return useQuery({
    queryKey: ['scoreImage', 'Bowling — Current Standings'],
    queryFn: () =>
      client.fetch<ScoreImage | null>(
        `*[_type == "scoreImage" && section == "Bowling — Current Standings"] | order(publishedAt desc)[0]`
      ),
  })
}

// ── Dynamic sections (renders Sanity content) ─────────────────────────────────

function SeasonSectionsDynamic({ sections }: { sections: SeasonSection[] }) {
  return (
    <>
      {sections.map((section) => (
        <Card
          key={section._id}
          className={section.highlight ? 'border-rox-gold bg-rox-gold-light' : undefined}
        >
          {section.title && <H3>{section.title}</H3>}
          <PortableText value={section.body} components={ptComponents} />
        </Card>
      ))}
    </>
  )
}

// ── Static fallback (used until Sanity sections are entered) ─────────────────

function SeasonSectionsStatic() {
  return (
    <>
      <Card>
        <H3>{CURRENT_SEASON} Schedule</H3>
        <P>Every other week (Tuesdays, 6:30pm) from October thru March.</P>
        <P>Lanes on at approximately 6:40pm for 10 minutes of practice.</P>
        <p className="mt-2.5 text-[0.82rem] text-rox-text3 italic">
          Specific {CURRENT_SEASON} dates are coming soon — check back once the schedule is finalized.
        </p>
      </Card>

      <Card>
        <H3>Event Dues — $40pp</H3>
        <RL>
          <RLI>$15.75 to the alleys for the 3 games of bowling</RLI>
          <RLI>$18 to the nightly Bracket Tournament payouts</RLI>
          <RLI>$6.25 to the Season-long competition payouts (Singles &amp; Team Champs) &amp; Administration</RLI>
        </RL>
      </Card>

      <Card>
        <H3>Handicapping</H3>
        <P>Everybody gets a handicap. You get 90% of your difference from <Callout>210</Callout>.</P>
      </Card>

      <Card>
        <H3>Singles — Included in Dues</H3>
        <P>Nightly Games and a Season-long Game.</P>
        <P>Nightly Brackets — Game 1 will be a qualifier to determine the seedings for 3 Brackets. There will be 2nd Chance Brackets for 1st and 2nd Round Losers.</P>
        <P>There will also be a Season-long Singles Bracket Tournament — seeding date TBD.</P>
      </Card>

      <Card>
        <H3>Teams — Season-Long Game (Included in Dues)</H3>
        <P>Each week, money will go to a fund for the Team Championship. Each night, your team will play another team.</P>
        <RL>
          <RLI>Teams will be competing for <Callout>3 points per week</Callout> using ALL 4 of their team members&apos; HCP scores.</RLI>
          <RLI>Team games will be Handicapped 100% based on Team Total. To calculate Team HCP, ADD all avgs on each team — teams get the difference from the best.</RLI>
          <RLI>Winner of each game gets 1 point — <Callout>no series points</Callout>.</RLI>
        </RL>
        <p className="font-semibold text-rox-text1 text-[0.9rem] mt-3 mb-1.5">Playoffs</p>
        <P>The winners of each half will qualify for the playoffs. There will also be 2 Wild Cards.</P>
        <RL>
          <RLI>The top 2 teams based on season points (not including half winners) will be the Wild Card teams.</RLI>
          <RLI>Playoff seedings will be determined by total points for the season between the 4 qualifiers.</RLI>
          <RLI>Best of 3 games (no series) for the Playoff matches and in the Finals. 1 game roll-off if tied.</RLI>
        </RL>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
          <div>
            <p className="text-[0.7rem] uppercase tracking-wider text-rox-text3 font-semibold mb-1.5">Tie-Break for Halves</p>
            <RL>
              <RLI>1. Head to Head in that Half</RLI>
              <RLI>2. Total Points Overall</RLI>
              <RLI>3. Head to Head Overall</RLI>
              <RLI>4. One Game Roll-Off</RLI>
            </RL>
          </div>
          <div>
            <p className="text-[0.7rem] uppercase tracking-wider text-rox-text3 font-semibold mb-1.5">Tie-Break for Seeding</p>
            <RL>
              <RLI>1. Head to Head Overall</RLI>
              <RLI>2. Highest total for a Half</RLI>
              <RLI>3. Coin Flip</RLI>
            </RL>
          </div>
        </div>
        <p className="mt-2.5 text-[0.82rem] text-rox-text3 italic">Top Seed (based on total points) chooses alleys for Semis and Finals.</p>
      </Card>

      <Card>
        <H3>Substitution Procedures</H3>
        <P>Players not attending may be substituted for from the pool of SUBS.</P>
        <RL>
          <RLI>Any team that wants to claim a SUB may do so before 5pm by contacting the commissioner.</RLI>
          <RLI>The commissioner will contact the other captains if he is claiming a SUB.</RLI>
          <RLI>Any team that doesn&apos;t claim their SUB by 5pm will be involved in a draft at 6:30pm.</RLI>
          <RLI>The lowest place team in the standings picks first, and so on.</RLI>
          <RLI>If there are no SUBS available or wanted, <Callout>the team may BLIND the missing bowler and use 199 for their HCP score</Callout>.</RLI>
        </RL>
      </Card>

      <Card>
        <H3>USBC Rules</H3>
        <P>USBC rules will govern all play with the following exceptions:</P>
        <RL>
          <RLI>Exception #1: The foul line is OFF, no fouls will be called.</RLI>
          <RLI>Exception #2: Balls that jump out of the gutter are legal.</RLI>
        </RL>
      </Card>

      <Card className="border-rox-gold bg-rox-gold-light">
        <H3>Payouts</H3>
        <P>We will hope to pay $400 to the League Champ — that&apos;s $100/guy. And $200 to the runner-up, $50/guy.</P>
        <P className="font-semibold text-rox-text1">All money will be paid at the end of the season.</P>
        <P>No nightly Team game and no High HCP games — All Bracket Tournaments.</P>
      </Card>
    </>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function BowlingCurrentPage() {
  const { data: sections } = useSeasonSections(CURRENT_SEASON)
  const { data: standingsImage } = useCurrentStandingsImage()
  const [lightbox, setLightbox] = useState<string | null>(null)
  const hasSections = sections && sections.length > 0

  useEffect(() => {
    if (!lightbox) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setLightbox(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox])

  return (
    <>
      <SectionLabel>Current Standings</SectionLabel>

      {standingsImage?.image ? (
        <Card className="p-0 overflow-hidden">
          {standingsImage.label && (
            <div className="px-4 pt-3 pb-2">
              <p className="text-[0.75rem] font-semibold uppercase tracking-wider text-rox-text3">
                {standingsImage.label}
              </p>
            </div>
          )}
          <img
            src={urlFor(standingsImage.image).url()}
            alt={standingsImage.label ?? 'Bowling standings'}
            className="w-full h-auto block cursor-zoom-in"
            onClick={() => setLightbox(urlFor(standingsImage.image).url())}
          />
          {standingsImage.caption && (
            <p className="px-4 py-2 text-[0.75rem] text-rox-text3 italic">{standingsImage.caption}</p>
          )}
        </Card>
      ) : (
        <Card>
          <p className="text-center text-rox-text3 py-6 text-[0.87rem]">
            No standings posted yet this season
          </p>
        </Card>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <img
            src={lightbox}
            alt="Standings full size"
            className="max-w-full max-h-full object-contain rounded-rox-sm shadow-rox"
          />
        </div>
      )}

      <SectionLabel>{CURRENT_SEASON} League Format &amp; Rules</SectionLabel>

      {hasSections ? <SeasonSectionsDynamic sections={sections} /> : <SeasonSectionsStatic />}
    </>
  )
}
