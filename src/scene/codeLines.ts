/**
 * Short, generic lines for the drifting code layer. They show the kind of code
 * behind the work (workflows, validation, queries, webhooks), never a platform's
 * API, a client's name or anything copied from an employer.
 */
export const codeLines: string[] = [
  'export const workflow = pipe(fetchLeads, dedupe, enrich, upsertContact)',
  "router.post('/forms/:id/submit', validate(formSchema), submitForm)",
  'SELECT client_id, sum(amount) FROM expenses GROUP BY client_id',
  "webhooks.on('report.ready', (event) => notify(event.clientId))",
  'if (!session.user) return res.status(401).end()',
  "await queue.add('sync', { source, cursor }, { attempts: 3 })",
  'def score(features: pd.DataFrame) -> pd.Series:',
  'const parsed = schema.safeParse(body); if (!parsed.success) return badRequest()',
  'await cache.set(`sync:${source}`, cursor, { ttl: 900 })',
  'export async function handler(req: Request): Promise<Response> {',
  "const dashboard = buildDashboard(metrics, { range: '30d' })",
  'for await (const page of paginate(client.list, { limit: 100 })) {',
  'const shift = await shifts.assign(staffId, { start, end, venueId })',
  "if (rows.length === 0) return { status: 'empty' as const }",
  'export const contact = z.object({ email: z.string().email(), name: z.string().min(1) })',
  "await retry(() => upload(file), { tries: 3, backoff: 'exponential' })",
  "app.use(rateLimit({ windowMs: 60_000, max: 30 }))",
  'model.fit(X_train, y_train); auc = roc_auc_score(y_test, model.predict_proba(X_test)[:, 1])',
  "const events = await db.event.findMany({ where: { clientId }, orderBy: { at: 'desc' } })",
  'export function toCsv(rows: Row[]): string { return rows.map(line).join("\\n") }',
  "test('rejects an empty email', async () => { expect(await submit({ email: '' })).toMatchObject({ ok: false }) })",
  "subscription.on('invoice.paid', (invoice) => activate(invoice.customer))",
  'const next = await job.run({ since: lastRun, dryRun: false })',
  "res.setHeader('Cache-Control', 'private, max-age=60')",
];
