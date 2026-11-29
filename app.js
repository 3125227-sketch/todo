const storageKey = "minimal-todo-items";
const initialTasks = [
  { id: 1, text: "今週の予定を確認する", done: false, priority: "high", due: "" },
  { id: 2, text: "読みかけの本を10ページ読む", done: false, priority: "normal", due: "" },
  { id: 3, text: "散歩に出かける", done: true, priority: "low", due: "" }
];
let tasks = JSON.parse(localStorage.getItem(storageKey) || "null") || initialTasks;
let filter = "all";
const input = document.querySelector("#task-input");
const dueInput = document.querySelector("#due-input");
const priorityInput = document.querySelector("#priority-input");
const list = document.querySelector("#task-list");
const template = document.querySelector("#task-template");
const empty = document.querySelector("#empty-state");
const ring = document.querySelector("#progress-ring");
function save() { localStorage.setItem(storageKey, JSON.stringify(tasks)); }
function localDateString(date = new Date()) { const year=date.getFullYear(); const month=String(date.getMonth()+1).padStart(2,"0"); const day=String(date.getDate()).padStart(2,"0"); return `${year}-${month}-${day}`; }
function filteredTasks() { return tasks.filter(task => filter === "all" || (filter === "done" ? task.done : !task.done)); }
function render() {
  const visible=filteredTasks(); list.replaceChildren();
  visible.forEach(task => {
    const item=template.content.firstElementChild.cloneNode(true); item.classList.toggle("completed",task.done); item.classList.add(`priority-${task.priority||"normal"}`);
    const text=item.querySelector(".task-text"); text.textContent=task.text; const content=document.createElement("div"); content.className="task-content"; text.replaceWith(content); content.append(text);
    const meta=document.createElement("div"); meta.className="task-meta"; const priorityNames={high:"優先度：高",normal:"優先度：ふつう",low:"優先度：低"};
    if(task.priority&&task.priority!=="normal"){const badge=document.createElement("span");badge.className=`badge ${task.priority}`;badge.textContent=priorityNames[task.priority];meta.append(badge);}
    if(task.due){const [year,month,day]=task.due.split("-").map(Number);const date=new Date(year,month-1,day);const overdue=!task.done&&task.due<localDateString();const badge=document.createElement("span");badge.className=`badge${overdue?" overdue":""}`;badge.textContent=`${overdue?"期限切れ · ":""}${date.toLocaleDateString("ja-JP",{year:"numeric",month:"numeric",day:"numeric"})}`;meta.append(badge);}
    const dueEdit=document.createElement("input");dueEdit.type="date";dueEdit.className="inline-date";dueEdit.value=task.due||"";dueEdit.setAttribute("aria-label",`${task.text}の期限`);dueEdit.title="期限を変更（空欄で解除）";dueEdit.addEventListener("change",()=>{task.due=dueEdit.value;save();render();});meta.append(dueEdit);content.append(meta);
    text.addEventListener("dblclick",()=>editTask(task,item,text)); const check=item.querySelector(".check-button");check.setAttribute("aria-label",task.done?"未完了に戻す":"完了にする");check.addEventListener("click",()=>{task.done=!task.done;save();render();});
    item.querySelector(".delete-button").addEventListener("click",()=>{tasks=tasks.filter(t=>t.id!==task.id);save();render();});list.append(item);
  });
  empty.hidden=visible.length>0;const done=tasks.filter(t=>t.done).length;const active=tasks.length-done;
  document.querySelector("#all-count").textContent=tasks.length;document.querySelector("#active-count").textContent=active;document.querySelector("#done-count").textContent=done;document.querySelector("#remaining-count").textContent=`残り ${active} 件`;document.querySelector("#clear-done").disabled=done===0;
  const percent=tasks.length?Math.round(done/tasks.length*100):0;ring.style.setProperty("--progress",`${percent*3.6}deg`);ring.setAttribute("aria-label",`進捗 ${percent}%`);document.querySelector("#progress-number").textContent=`${percent}%`;document.querySelector("#progress-message").textContent=active===0&&tasks.length?"おつかれさま！ 今日のタスクはすべて完了です。":`あと ${active} 件。ひとつずつ、進めていこう。`;
}
function editTask(task,item,text){if(item.classList.contains("editing"))return;item.classList.add("editing");const edit=document.createElement("input");edit.className="edit-input";edit.value=task.text;text.after(edit);edit.focus();edit.select();let finished=false;const finish=()=>{if(finished)return;finished=true;const value=edit.value.trim();if(value)task.text=value;save();render();};edit.addEventListener("blur",finish);edit.addEventListener("keydown",e=>{if(e.key==="Enter")finish();if(e.key==="Escape"){finished=true;render();}});}
function addTask(){const text=input.value.trim();if(!text)return input.focus();tasks.unshift({id:Date.now(),text,done:false,due:dueInput.value,priority:priorityInput.value});input.value="";dueInput.value="";priorityInput.value="normal";save();render();}
document.querySelector("#add-button").addEventListener("click",addTask);input.addEventListener("keydown",event=>{if(event.key==="Enter")addTask();});
document.querySelectorAll(".filter").forEach(button=>button.addEventListener("click",()=>{filter=button.dataset.filter;document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===button));render();}));
document.querySelector("#clear-done").addEventListener("click",()=>{tasks=tasks.filter(t=>!t.done);save();render();});document.querySelector("#today-label").textContent=new Intl.DateTimeFormat("ja-JP",{month:"long",day:"numeric",weekday:"short"}).format(new Date()).toUpperCase();render();
