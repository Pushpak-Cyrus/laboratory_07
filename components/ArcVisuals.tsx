type Row = { label: string; values: string[] };

function DataTable({ caption, headers, rows }: { caption: string; headers: string[]; rows: Row[] }) {
  return <div className="arc-data-table-wrap"><table className="arc-data-table"><caption>{caption}</caption><thead><tr>{headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead><tbody>{rows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th>{row.values.map((value, index) => <td key={`${row.label}-${index}`}>{value}</td>)}</tr>)}</tbody></table></div>;
}

function Bars({ title, description, items, max }: { title: string; description: string; items: { label: string; value: number; display: string }[]; max: number }) {
  return <figure className="arc-chart"><figcaption><strong>{title}</strong><span>{description}</span></figcaption><div className="arc-bars" role="img" aria-label={`${title}. ${items.map((item) => `${item.label}: ${item.display}`).join("; ")}`}>
    {items.map((item) => <div className="arc-bar-row" key={item.label}><span>{item.label}</span><div className="arc-bar-track"><i style={{ width: `${Math.max(2, (item.value / max) * 100)}%` }} /></div><b>{item.display}</b></div>)}
  </div></figure>;
}

export function ArcVisuals({ slug }: { slug: string }) {
  if (slug === "approach") return <section className="arc-visuals" aria-label="Oracle comparison data">
    <Bars title="Oracle path vs earlier agent trace" description="Action count for the first level; three games with comparable traces." max={35} items={[{ label: "cd82 · oracle", value: 5, display: "5 actions" }, { label: "cd82 · agent", value: 8, display: "8 actions" }, { label: "sp80 · oracle", value: 4, display: "4 actions" }, { label: "sp80 · agent", value: 12, display: "12 actions" }, { label: "tu93 · oracle", value: 18, display: "18 actions" }, { label: "tu93 · agent", value: 35, display: "35 actions" }]} />
    <DataTable caption="Recorded first-level path comparison" headers={["Game", "Oracle BFS", "Earlier agent trace", "Difference"]} rows={[{ label: "cd82", values: ["5 actions", "8 actions", "+3"] }, { label: "sp80", values: ["4 actions", "12 actions", "+8"] }, { label: "tu93", values: ["18 actions", "35 actions", "+17"] }]} />
    <p className="arc-visual-note">Earlier traces are from prior runs. Oracle is diagnostic and was not called by the agent.</p>
  </section>;

  if (slug === "results") return <section className="arc-visuals" aria-label="Local evaluation results">
    <p className="arc-visual-caveat">LOCAL EVALUATION · 25 GAMES · NOT AN OFFICIAL LEADERBOARD RESULT</p>
    <Bars title="Games completing a first level" description="Both configurations completed a first level in 5 of 25 games." max={25} items={[{ label: "Default search", value: 5, display: "5 / 25" }, { label: "Deepening + widening", value: 5, display: "5 / 25" }]} />
    <Bars title="Mean scorecard" description="Reported mean scorecard; values are percentages." max={0.0556} items={[{ label: "Default search", value: 0.0556, display: "0.0556%" }, { label: "Deepening + widening", value: 0.0032, display: "0.0032%" }]} />
    <DataTable caption="Paired local evaluation summary" headers={["Search condition", "First levels completed", "Mean scorecard", "Evaluation"]} rows={[{ label: "Default frontier search", values: ["5 / 25", "0.0556%", "Local"] }, { label: "Deepening + widening", values: ["5 / 25", "0.0032%", "Local"] }]} />
    <p className="arc-visual-note">One cached layout and seed per game, one run per condition, 5,000-action budget including RESET, and no clean held-out set. The sample does not establish that either configuration is better.</p>
  </section>;

  if (slug === "what-didnt-work") return <section className="arc-visuals" aria-label="Failed and inconclusive experiment data">
    <Bars title="E5 detector validation gate" description="Within 10% of measured level limits; pre-declared pass threshold was 12 of 15." max={15} items={[{ label: "Detector matches", value: 10, display: "10 / 15" }, { label: "Required to pass", value: 12, display: "12 / 15" }]} />
    <Bars title="Replay divergence range" description="Observed replay misses across five games; this range is not a per-game distribution." max={20} items={[{ label: "Lowest observed", value: 7, display: "7.0%" }, { label: "Highest observed", value: 17.3, display: "17.3%" }]} />
    <DataTable caption="Outcomes from attempted modules" headers={["Experiment", "Observed result", "Interpretation"]} rows={[{ label: "LLM goal heuristic", values: ["Valid code for 1 / 9 games", "No usable gain"] }, { label: "Mushroom-body predictor", values: ["Beat last-signature baseline in 7 / 14; logistic control in 5 / 14", "No clear gain over both baselines"] }, { label: "Forced 50-action E5 cap", values: ["Matched baseline in 11 / 25 games", "Replay actions counted toward cap"] }, { label: "Skip reduced resets", values: ["24 / 25 games", "Added no completed level"] }]} />
    <p className="arc-visual-note">The E5 attempt cap remains untested: its detector fell short of its pre-declared validation threshold.</p>
  </section>;

  return null;
}
