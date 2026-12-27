// The visitor's own ballot. A polling officer offers the role of an evening
// student once. Whoever takes it gets one paper per cycle, marks it alone and
// drops it into the sealed box, and only that moment is saved. Nobody in the
// game reads the choice again, except the count when two names are level.
import {byId} from './election-cast.js'
import {ballotKey,choiceIn} from './election-cycle.js'

export const leash=25                                     // metres one may walk with a paper
// `book` returns the saved state, see living-state.js.
export function createBallot(book,save=()=>{}){
  let paper=null
  const votes=()=>book()?.votes||{}
  // A save keeps the last two dozen entries. The role goes to the end again
  // with every vote, so it is never the one that falls out.
  function keep(key,value){
    const v=book()?.votes
    if(!v)return false
    const role=key==='role'?value:v.role
    delete v.role
    if(key!=='role'){delete v[key];v[key]=value}
    if(role)v.role=role
    save()
    return true
  }
  const role=()=>votes().role||null,voted=n=>!!choiceIn(votes(),n)
  return {
    // 'student', 'visitor', or nothing while nobody has asked.
    get role(){return role()},
    get paper(){return paper},
    voted,
    answer(yes){return keep('role',yes?'student':'visitor')},
    take(n,place){
      if(role()!=='student'||voted(n)||paper)return false
      paper={n,place,choice:null}
      return true
    },
    mark(id){if(!paper||!byId[id])return false;paper.choice=id;return true},
    fold(){if(!paper?.choice)return false;paper.folded=true;return true},
    open(){if(paper)paper.folded=false},
    drop(n,place){
      if(!paper?.folded||paper.n!==n||paper.place!==place||voted(n))return false
      const {choice}=paper
      paper=null
      return keep(ballotKey(n),choice)
    },
    // Back to the desk without a trace: the box was sealed, or one walked off.
    giveBack(){const had=!!paper;paper=null;return had}
  }
}
