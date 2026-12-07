const fs=require('fs');
const {Document,Packer,Paragraph,TextRun,HeadingLevel,Table,TableRow,TableCell,WidthType,ShadingType,AlignmentType,PageBreak,BorderStyle,Footer,PageNumber}=require('docx');
const F="Times New Roman";
const W=9026; // A4 text width with 1in margins
const p=(t,o={})=>new Paragraph({spacing:{after:120},...o,children:[new TextRun({text:t,font:F,size:24,...(o.run||{})})]});
const hint=t=>new Paragraph({spacing:{after:120},children:[new TextRun({text:"[ "+t+" ]",font:F,size:22,italics:true,color:"808080"})]});
const label=(l,h)=>new Paragraph({spacing:{before:120,after:60},children:[new TextRun({text:l+" ",font:F,size:24,bold:true}),new TextRun({text:"[ "+h+" ]",font:F,size:22,italics:true,color:"808080"})]});
const H=(t,l)=>new Paragraph({heading:l,children:[new TextRun({text:t})]});
const border={style:BorderStyle.SINGLE,size:4,color:"999999"};
const borders={top:border,bottom:border,left:border,right:border};
function cell(t,w,o={}){return new TableCell({borders,width:{size:w,type:WidthType.DXA},margins:{top:60,bottom:60,left:100,right:100},
 shading:o.head?{type:ShadingType.CLEAR,fill:"E7E6E6",color:"auto"}:undefined,
 children:[new Paragraph({children:[new TextRun({text:t,font:F,size:o.hint?20:22,bold:!!o.head,italics:!!o.hint,color:o.hint?"808080":"000000"})]})]});}
function table(rows,widths){return new Table({width:{size:widths.reduce((a,b)=>a+b),type:WidthType.DXA},columnWidths:widths,
 rows:rows.map(r=>new TableRow({children:r.map((c,i)=>cell(c.t,widths[i],c))}))});}

const D=JSON.parse(fs.readFileSync(process.argv[2]));
const kids=[];
// cover
["Student ID:","Student Name:","Student Signature:"].forEach(t=>kids.push(p(t)));
kids.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:240,after:60},children:[new TextRun({text:"CENG 473 Security of Information and Communication Technologies",font:F,size:28,bold:true})]}));
kids.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:60},children:[new TextRun({text:"Take-Home Exam",font:F,size:28,bold:true})]}));
kids.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:240},children:[new TextRun({text:"Submission deadline: December 13, 2026",font:F,size:24})]}));
kids.push(table([[{t:"Questions",head:1},{t:"Max. Score",head:1},{t:"Your Score",head:1}],[{t:"I"},{t:"50"},{t:""}],[{t:"II-1"},{t:"30"},{t:""}],[{t:"II-2"},{t:"20"},{t:""}],[{t:"Total",head:1},{t:"100",head:1},{t:""}]],[2000,2000,4000]));
kids.push(new Paragraph({spacing:{before:360},children:[new TextRun({text:"TEMPLATE NOTE: replace every grey [ … ] hint with your own text and delete all hints before exporting to <studentID>.pdf.",font:F,size:20,italics:true,color:"C00000"})]}));
kids.push(new Paragraph({children:[new PageBreak()]}));
// Part I
kids.push(H("Part I: Cybersecurity Event Types in Real-World Incidents",HeadingLevel.HEADING_1));
kids.push(hint("Intro, 3–4 sentences: what CySecED is (Trong et al., 2020), what an event trigger is, which 5 types you chose and why. Notes: notes/01_event_types.md"));
D.part1.forEach((ty,ti)=>{
 kids.push(H(`${ti+1}. ${ty.type}`,HeadingLevel.HEADING_2));
 kids.push(hint(`Definition of ${ty.type} in your own words + cite (Trong et al., 2020, ${ty.table})`));
 ty.items.forEach((it,ii)=>{
  kids.push(H(`${ti+1}.${ii+1} ${it.title}`,HeadingLevel.HEADING_3));
  kids.push(label("Description:",`2–4 sentences of your own. Notes: §${ti+1}.${ii+1}`));
  kids.push(table([
   [{t:"Source & date",head:1},{t:it.src}],
   [{t:"Event type(s)",head:1},{t:"[ primary type + secondary types ]",hint:1}],
   [{t:"Trigger(s)",head:1},{t:"[ short quote, trigger word in bold ]",hint:1}],
   [{t:"Justification",head:1},{t:"[ why it matches the paper's definition ]",hint:1}],
  ],[2200,W-2200]));
  kids.push(label("Consequences:","2–3 sentences: actual / potential impact"));
 });
});
// Part II-1
kids.push(new Paragraph({children:[new PageBreak()]}));
kids.push(H("Part II-1: Data Segregation Incidents",HeadingLevel.HEADING_1));
kids.push(hint("Intro: define data segregation; physical vs logical vs database-level vs access-control isolation (notes/03 §0, OWASP Multi-Tenant Cheat Sheet)"));
D.part21.forEach((c,i)=>{
 kids.push(H(`Case ${i+1}: ${c}`,HeadingLevel.HEADING_2));
 [["Incident Description:","organization, affected systems, nature of the problem"],
  ["Data Segregation Analysis:","how segregation was implemented / misconfigured / not enforced"],
  ["Security Vulnerabilities:","unauthorized access, leakage, cross-tenant exposure, privilege escalation"],
  ["Real-World Impact:","confidentiality, privacy, regulatory compliance, reputation"],
  ["Mitigation Strategies:","isolation, RBAC, tenant isolation, encryption, access restrictions, assessments"]].forEach(([l,h])=>kids.push(label(l,h)));
});
kids.push(H("Summary of Mitigations",HeadingLevel.HEADING_2));
kids.push(hint("Optional: summary table (measure → which cases), see notes/03"));
// Part II-2
kids.push(new Paragraph({children:[new PageBreak()]}));
kids.push(H("Part II-2: Web Application and SQL Fuzzing",HeadingLevel.HEADING_1));
kids.push(hint("Intro: what fuzzing is (OWASP); black-box vs grey-box; mutation vs grammar-based; why SQL is hard to fuzz (notes/04 §0)"));
D.part22.forEach((c,i)=>{
 kids.push(H(`Case ${i+1}: ${c}`,HeadingLevel.HEADING_2));
 [["Incident Description:","affected application / system / database, nature of the issue"],
  ["Fuzzing Techniques:","approach used and its purpose (no exploit payloads!)"],
  ["Real-World Impact:","data access, manipulation, disclosure, system compromise"],
  ["Mitigation Strategies:","prepared statements, parameterized queries, input handling, fuzzing in CI"]].forEach(([l,h])=>kids.push(label(l,h)));
});
kids.push(H("Summary of Mitigations",HeadingLevel.HEADING_2));
kids.push(hint("Optional: summary table, see notes/04"));
// References
kids.push(new Paragraph({children:[new PageBreak()]}));
kids.push(H("References",HeadingLevel.HEADING_1));
D.refs.forEach(r=>kids.push(new Paragraph({spacing:{after:100},indent:{left:720,hanging:720},children:[new TextRun({text:r,font:F,size:22})]})));

const doc=new Document({styles:{default:{document:{run:{font:F,size:24}}},
 paragraphStyles:[
  {id:"Heading1",name:"Heading 1",basedOn:"Normal",next:"Normal",quickFormat:true,run:{font:F,size:32,bold:true},paragraph:{spacing:{before:240,after:120},keepNext:true,outlineLevel:0}},
  {id:"Heading2",name:"Heading 2",basedOn:"Normal",next:"Normal",quickFormat:true,run:{font:F,size:28,bold:true},paragraph:{spacing:{before:240,after:100},keepNext:true,outlineLevel:1}},
  {id:"Heading3",name:"Heading 3",basedOn:"Normal",next:"Normal",quickFormat:true,run:{font:F,size:24,bold:true,italics:true},paragraph:{spacing:{before:200,after:80},keepNext:true,outlineLevel:2}}]},
 sections:[{properties:{page:{margin:{top:1440,bottom:1440,left:1440,right:1440}}},
  footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({children:[PageNumber.CURRENT],font:F,size:20})]})]})},
  children:kids}]});
Packer.toBuffer(doc).then(b=>fs.writeFileSync(process.argv[3],b));
