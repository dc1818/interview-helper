// SQL exercises. They run in SQLite, inside the same sandboxed Python as the algorithm lessons.
// tables: {name:{cols:'id INTEGER PRIMARY KEY, name TEXT', rows:[[1,'Aki']]}}. A check can bring its own rows.
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const literal=v=>v===null?'NULL':typeof v==='number'?String(v):"'"+String(v).replaceAll("'","''")+"'";
const columns=cols=>cols.split(/,(?![^(]*\))/).map(c=>c.trim().split(' ')[0]);
export const setup=(tables={},rows={})=>Object.entries(tables).map(([name,t])=>`CREATE TABLE ${name} (${t.cols});\n`+(rows[name]||t.rows).map(r=>`INSERT INTO ${name} VALUES (${r.map(literal).join(', ')});\n`).join('')).join('');
export const tablesHtml=tables=>Object.entries(tables||{}).map(([name,t])=>`<div class="sql-table"><table><caption>${esc(name)}</caption><thead><tr>${columns(t.cols).map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.length?'':`<tr><td colspan="9" class="mute">no rows</td></tr>`}${t.rows.map(r=>`<tr>${r.map(v=>`<td>${v===null?'NULL':esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('');
/** The tables a check brought its own rows for. */
export const otherRows=(tables,rows)=>tablesHtml(Object.fromEntries(Object.entries(rows||{}).map(([name,list])=>[name,{...tables[name],rows:list}])));
const checker=`import sqlite3

def _parts(sql):
    parts, now = [], ''
    for letter in sql:
        now += letter
        if letter == ';' and sqlite3.complete_statement(now):
            parts.append(now)
            now = ''
    parts.append(now)
    return [p for p in parts if any(line.split('--')[0].strip(' \\t;') for line in p.splitlines())]

def _open(setup):
    db = sqlite3.connect(':memory:', isolation_level=None)
    db.execute('PRAGMA foreign_keys = ON')
    db.executescript(setup)
    return db

def _run(db, parts):
    rows = []
    for part in parts:
        cursor = db.execute(part)
        if cursor.description:
            rows = cursor.fetchmany(1000)
    return rows

def _value(v):
    if v is None:
        return 'NULL'
    if isinstance(v, float):
        v = round(v, 6)
        return str(int(v)) if v == int(v) else str(v)
    return str(v)

def _text(rows):
    return '\\n'.join(' | '.join(_value(v) for v in row) for row in rows) or 'no rows'

def check(sql, setup, then, mode):
    db, parts = _open(setup), _parts(sql)
    if not parts:
        return 'nothing written yet'
    if mode == 'stopped':
        before = _text(_run(db, _parts(then)))
        for stop in range(1, len(parts)):
            other = _open(setup)
            _run(other, parts[:stop])
            if other.in_transaction:
                other.execute('ROLLBACK')
            if _text(_run(other, _parts(then))) != before:
                return 'only a part of it was saved'
        return 'nothing changed'
    try:
        rows = _run(db, parts)
    except sqlite3.IntegrityError:
        if mode != 'refused':
            raise
        if db.in_transaction:
            db.execute('ROLLBACK')
    if mode == 'try':
        steps = _parts(then)
        _run(db, steps[:-1])
        try:
            _run(db, steps[-1:])
            return 'accepted'
        except sqlite3.IntegrityError:
            return 'refused'
    if mode == 'plan':
        plan = ' '.join(row[3] for row in db.execute('EXPLAIN QUERY PLAN ' + then))
        how = 'reads the whole table' if 'SCAN' in plan else 'finds the rows with an index'
        return how + (', then sorts them' if 'TEMP B-TREE' in plan else '')
    return _text(_run(db, _parts(then)) if then else rows)
`;
/** What the Python runner needs to check someone's SQL. */
export const sqlJob=(t,sql)=>({code:checker,function:'check',tests:t.checks.map(c=>({name:c.name,args:[sql,setup(t.tables,c.rows),c.then||'',c.mode||''],expected:c.want}))});
/** Plain advice for a database error. */
export function sqlTip(error=''){
  let m;if(m=error.match(/near "(.+?)": syntax error/))return`The database got lost at “${m[1]}”. The mistake is there or just before it: often a missing comma, or words in the wrong order.`;
  if(/incomplete input/.test(error))return'The statement stops too early. Is a bracket or a word missing at the end?';
  if(m=error.match(/no such column: (\S+)/))return`There is no column ${m[1]}. Compare it with the names in the tables. Text needs single quotes.`;
  if(m=error.match(/no such table: (\S+)/))return`There is no table called ${m[1]}. Check the spelling.`;
  if(m=error.match(/ambiguous column name: (\S+)/))return`Two tables have a column ${m[1]}. Write the table’s name before it, such as members.${m[1]}.`;
  if(/misuse of aggregate/.test(error))return'SUM and COUNT can’t be used in WHERE. Use HAVING, after GROUP BY.';
  if(/within a transaction/.test(error))return'There is a second BEGIN before the first one was finished with COMMIT.';if(/no transaction is active/.test(error))return'There is a COMMIT or ROLLBACK without a BEGIN before it.';
  if(/already exists/.test(error))return'Something with this name was created before. Is it in your code twice?';if(/foreign key mismatch/.test(error))return'A foreign key has to point to a primary key, or to a column that is unique.';return'';
}
