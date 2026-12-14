import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import GameLayout from '../components/GameLayout'
import { gameInstructions, getGame } from '../data/games'
import { getBest, saveBest } from '../utils/storage'
import ArrowRunner from './ArrowRunner'
import Snake from './Snake'
import LevelStage from './LevelStage'
import FocusCircle from './FocusCircle'
const ArrowEscape = lazy(() => import('./arrow-escape/ArrowEscape'))

function useGameScore(id, initial = 0) {
  const [score, setScore] = useState(initial)
  useEffect(() => { if (score) saveBest(id, score) }, [id, score])
  return [score, setScore]
}

function Two048({ level, onLevelComplete }) {
  const start=()=>Array.from({length:16},()=>0)
  const add=(b)=>{const e=b.map((v,i)=>v?null:i).filter((v)=>v!==null);if(!e.length)return b;const copy=[...b];copy[e[Math.floor(Math.random()*e.length)]]=Math.random()<.9?2:4;return copy}
  const [board,setBoard]=useState(()=>add(add(start())));const [score,setScore]=useGameScore('2048')
  const [won,setWon]=useState(false)
  useEffect(() => {
    if (level && board.some((tile) => tile >= 2 ** (level + 5))) onLevelComplete()
  }, [board, level, onLevelComplete])
  const slide=(b,dir)=>{
    const out=[...b];let gained=0
    for(let line=0;line<4;line++){let vals=[]
      for(let pos=0;pos<4;pos++){let i=dir==='left'?line*4+pos:dir==='right'?line*4+(3-pos):dir==='up'?pos*4+line:(3-pos)*4+line;vals.push(out[i])}
      vals=vals.filter(Boolean);for(let i=0;i<vals.length-1;i++)if(vals[i]===vals[i+1]){vals[i]*=2;gained+=vals[i];vals.splice(i+1,1)}
      while(vals.length<4)vals.push(0)
      for(let pos=0;pos<4;pos++){let i=dir==='left'?line*4+pos:dir==='right'?line*4+(3-pos):dir==='up'?pos*4+line:(3-pos)*4+line;out[i]=vals[pos]}
    }return {board:out,gained}
  }
  const move=(dir)=>{
    setBoard((old)=>{const r=slide(old,dir);if(r.board.join(',')===old.join(','))return old;setScore((v)=>v+r.gained);if(r.board.includes(2048))setWon(true);return add(r.board)})
  }
  useEffect(()=>{const key=(e)=>{const m={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};if(m[e.key]){e.preventDefault();move(m[e.key])}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)})
  const restart=()=>{setBoard(add(add(start())));setScore(0);setWon(false)}
  return <div className="twenty48" onTouchStart={(e)=>{e.currentTarget.dataset.x=e.touches[0].clientX;e.currentTarget.dataset.y=e.touches[0].clientY}} onTouchEnd={(e)=>{const x=e.changedTouches[0].clientX-Number(e.currentTarget.dataset.x);const y=e.changedTouches[0].clientY-Number(e.currentTarget.dataset.y);if(Math.max(Math.abs(x),Math.abs(y))>20)move(Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up'))}}>
    <div className="memory-meta"><span>Score: {score}</span><span>Best: {getBest('2048')}</span></div>
    {won&&<div className="win-banner">You reached 2048!</div>}<div className="tile-grid">{board.map((v,i)=><div key={i} className={`tile tile-${v||0}`}>{v||''}</div>)}</div>
  </div>
}

function MemoryMatch({ level, onLevelComplete }){
  const levels={Easy:4,Medium:6,Hard:8};const [difficulty,setDifficulty]=useState('Easy');const [cards,setCards]=useState([]);const [open,setOpen]=useState([]);const [matched,setMatched]=useState([]);const [moves,setMoves]=useState(0);const [time,setTime]=useState(0)
  const flipTimer=useRef(null)
  const restart=(l=difficulty)=>{clearTimeout(flipTimer.current);const icons=['🍒','⭐','🎮','🚀','🐼','🍀','🎯','🔥'].slice(0,level ? level+1 : levels[l]/2);const deck=[...icons,...icons];for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}setCards(deck.map((icon,i)=>({icon,id:i})));setOpen([]);setMatched([]);setMoves(0);setTime(0)}
  useEffect(()=>{restart('Easy');return()=>clearTimeout(flipTimer.current)},[])
  useEffect(()=>{if(cards.length&&matched.length===cards.length)return;const timer=setInterval(()=>setTime((v)=>v+1),1000);return()=>clearInterval(timer)},[cards.length,matched.length])
  useEffect(()=>{if(level&&cards.length&&matched.length===cards.length)onLevelComplete()},[level,cards.length,matched.length,onLevelComplete])
  const flip=(card)=>{if(open.length===2||open.includes(card.id)||matched.includes(card.id))return;const next=[...open,card.id];setOpen(next);if(next.length===2){setMoves((v)=>v+1);const a=cards.find((c)=>c.id===next[0]);const b=cards.find((c)=>c.id===next[1]);if(a.icon===b.icon)setMatched((m)=>[...m,...next]);flipTimer.current=setTimeout(()=>setOpen([]),650)}}
  return <div>{!level&&<div className="game-options">{Object.keys(levels).map((l)=><button className={difficulty===l?'active':''} key={l} onClick={()=>{setDifficulty(l);restart(l)}}>{l}</button>)}</div>}<div className="memory-meta"><span>Moves: {moves}</span><span>Time: {time}s</span></div><div className="memory-grid cols-4">{cards.map((card)=><button key={card.id} className={open.includes(card.id)||matched.includes(card.id)?'memory-card revealed':'memory-card'} onClick={()=>flip(card)} aria-label={open.includes(card.id)||matched.includes(card.id)?`Card ${card.icon}`:'Flip card'}>{open.includes(card.id)||matched.includes(card.id)?card.icon:'?'}</button>)}</div>{!level&&matched.length===cards.length&&cards.length>0&&<div className="win-banner">Perfect memory!</div>}</div>
}

function TicTacToe({ level, onLevelComplete }){
  const [board,setBoard]=useState(Array(9).fill(null))
  const [xTurn,setXTurn]=useState(true)
  const [mode,setMode]=useState('computer')
  const [scores,setScores]=useState({X:0,O:0,Draw:0})
  useEffect(()=>{if(level && mode==='computer' && scores.X>=level)onLevelComplete()},[level,mode,scores.X,onLevelComplete])
  const winner=(b)=>{const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];for(const [a,c,d]of lines)if(b[a]&&b[a]===b[c]&&b[a]===b[d])return b[a];return b.every(Boolean)?'Draw':null}
  const play=(i)=>{
    if(board[i]||winner(board))return
    const next=[...board];next[i]=xTurn?'X':'O';setBoard(next)
    const w=winner(next)
    if(w){setScores((s)=>({...s,[w]:s[w]+1})) ;return}
    setXTurn(!xTurn)
  }
  useEffect(()=>{if(mode==='computer'&&!xTurn&&!winner(board)){const open=board.map((v,i)=>v?null:i).filter((v)=>v!==null);if(open.length){const i=open[Math.floor(Math.random()*open.length)];const timer=setTimeout(()=>play(i),350);return()=>clearTimeout(timer)}}},[board,xTurn,mode])
  const restart=()=>{setBoard(Array(9).fill(null));setXTurn(true)}
  const w=winner(board)
  return <div>{!level&&<div className="game-options"><button className={mode==='computer'?'active':''} onClick={()=>setMode('computer')}>Computer</button><button className={mode==='friend'?'active':''} onClick={()=>setMode('friend')}>Two player</button></div>}<div className="memory-meta"><span>X: {scores.X}</span><span>Draw: {scores.Draw}</span><span>O: {scores.O}</span></div><div className="ttt-grid">{board.map((v,i)=><button key={i} onClick={()=>{if(mode!=='computer'||xTurn)play(i)}}>{v}</button>)}</div>{w&&<div className="win-banner">{w==='Draw'?'Draw!':`${w} wins!`}<button onClick={restart}>Again</button></div>}</div>
}

function ReactionTest({ level, onLevelComplete }){
    const [phase,setPhase]=useState('idle');const [start,setStart]=useState(0);const [result,setResult]=useState(null);const [best,setBest]=useState(getBest('reaction-test'))
    const timer=useRef(null)
    useEffect(()=>()=>clearTimeout(timer.current),[])
    const begin=()=>{clearTimeout(timer.current);setResult(null);setPhase('waiting');timer.current=setTimeout(()=>{setStart(performance.now());setPhase('go')},1200+Math.random()*2200)}
    const tap=()=>{if(phase==='waiting'){clearTimeout(timer.current);setPhase('false');return}if(phase==='go'){const ms=Math.round(performance.now()-start);setResult(ms);setPhase('idle');if(!best||ms<best){setBest(ms);saveBest('reaction-test',ms)}if(level && ms<=450-(level-1)*40)onLevelComplete()}else begin()}
    return <div className={`reaction-box ${phase}`} onPointerDown={tap}><span>{phase==='idle'?(result?`${result} ms`:'Tap to start'):phase==='waiting'?'Wait for green...':phase==='go'?'TAP NOW!':'Too soon!'}</span>{phase==='idle'&&<small>Best: {best||'—'} ms</small>}</div>
  }

  function Minesweeper({ level, onLevelComplete }){
    const [difficulty,setDifficulty]=useState(level ? ['Easy','Medium','Hard'][level-1] : 'Easy');const configs={Easy:[8,8,10],Medium:[12,12,20],Hard:[16,16,40]}
    const [board,setBoard]=useState([]);const [over,setOver]=useState(false);const [won,setWon]=useState(false);const [score,setScore]=useGameScore('minesweeper')
    const restart=(l=difficulty)=>{const [cols,rows,mines]=configs[l];let cells=Array.from({length:cols*rows},(_,i)=>({i,mine:false,revealed:false,flag:false,near:0}));const spots=new Set();while(spots.size<mines)spots.add(Math.floor(Math.random()*cells.length));cells=cells.map((c,i)=>({...c,mine:spots.has(i)}));cells=cells.map((c,i)=>{if(c.mine)return c;let n=0;for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){const cx=i%cols+x,cy=Math.floor(i/cols)+y;if(cx>=0&&cx<cols&&cy>=0&&cy<rows&&cells[cy*cols+cx].mine)n++}return {...c,near:n}});setBoard(cells);setOver(false);setWon(false);setScore(0)}
    useEffect(()=>restart(difficulty),[])
    const reveal=(i)=>{
      if(over||won||board[i].flag||board[i].revealed)return
      if(board[i].mine){setBoard((b)=>b.map((c,j)=>({...c,revealed:c.mine || j===i ? true : c.revealed})));setOver(true);return}
      const [cols]=configs[difficulty];const next=board.map((c)=>({...c}))
      const flood=(p)=>{if(next[p]?.revealed||next[p]?.flag)return;next[p].revealed=true;if(next[p].near===0)for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){const cx=p%cols+x,cy=Math.floor(p/cols)+y;if(cx>=0&&cx<cols&&cy>=0&&cy<configs[difficulty][1]&&!(x===0&&y===0))flood(cy*cols+cx)}}
      flood(i);setBoard(next);const safe=next.filter((c)=>!c.mine).every((c)=>c.revealed);if(safe){setWon(true);setScore((s)=>s+100);if(level)onLevelComplete()}
    }
    const flag=(e,i)=>{e.preventDefault();if(over||won||board[i].revealed)return;setBoard((b)=>b.map((c,j)=>j===i&&!c.revealed?{...c,flag:!c.flag}:c))}
    return <div>{!level&&<div className="game-options">{Object.keys(configs).map((l)=><button className={difficulty===l?'active':''} key={l} onClick={()=>{setDifficulty(l);restart(l)}}>{l}</button>)}</div>}<div className={`mine-grid level-${difficulty.toLowerCase()}`} style={{gridTemplateColumns:`repeat(${configs[difficulty][0]},1fr)`}}>{board.map((c,i)=><button key={i} className={c.revealed?(c.mine?'mine revealed-mine':`mine revealed n${c.near}`):(c.flag?'mine flagged':'mine')} onClick={()=>reveal(i)} onContextMenu={(e)=>flag(e,i)} aria-label="Mine cell">{c.revealed?(c.mine?'💣':c.near||''):c.flag?'🚩':''}</button>)}</div>{(over||won)&&<div className="win-banner">{won?'Field cleared!':'Mine triggered!'}<button onClick={()=>restart(difficulty)}>Again</button></div>}</div>
  }

  const sudokuPuzzle=[
    [5,3,0,0,7,0,0,0,0],[6,0,0,1,9,5,0,0,0],[0,9,8,0,0,0,0,6,0],
    [8,0,0,0,6,0,0,0,3],[4,0,0,8,0,3,0,0,1],[7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0],[0,0,0,4,1,9,0,0,5],[0,0,0,0,8,0,0,7,9]]
  const sudokuSolution=[
    [5,3,4,6,7,8,9,1,2],[6,7,2,1,9,5,3,4,8],[1,9,8,3,4,2,5,6,7],
    [8,5,9,7,6,1,4,2,3],[4,2,6,8,5,3,7,9,1],[7,1,3,9,2,4,8,5,6],
    [9,6,1,5,3,7,2,8,4],[2,8,7,4,1,9,6,3,5],[3,4,5,2,8,6,1,7,9]]
  function Sudoku({ level, onLevelComplete }){
    const [puzzle]=useState(()=>{let fill=level===1?30:level===2?15:0;return sudokuPuzzle.map((row,r)=>row.map((v,c)=>{if(!v&&fill>0){fill--;return sudokuSolution[r][c]}return v}))})
    const [board,setBoard]=useState(()=>puzzle.map((r)=>[...r]))
    const [errors,setErrors]=useState(new Set())
    const [won,setWon]=useState(false)
    const [selected,setSelected]=useState(null)
    useEffect(()=>{let total=0;const timer=setInterval(()=>total++,1000);return()=>clearInterval(timer)},[])
    const input=(n)=>{if(!selected)return;const [r,c]=selected;if(puzzle[r][c])return;const next=board.map((row)=>[...row]);next[r][c]=n;setBoard(next);const bad=new Set();next.forEach((row,rr)=>row.forEach((v,cc)=>{if(v&&v!==sudokuSolution[rr][cc])bad.add(`${rr}-${cc}`)}));setErrors(bad);if(next.every((row,r)=>row.every((v,c)=>v===sudokuSolution[r][c]))){setWon(true);if(level)onLevelComplete()}}
    const hint=()=>{if(!selected)return;const[r,c]=selected;input(sudokuSolution[r][c])}
    return <div><div className="sudoku-grid">{board.map((row,r)=>row.map((v,c)=><button key={`${r}-${c}`} className={`${puzzle[r][c]?'fixed':''} ${errors.has(`${r}-${c}`)?'error':''} ${selected?.[0]===r&&selected?.[1]===c?'selected':''}`} onClick={()=>setSelected([r,c])}>{v||''}</button>))}</div><div className="number-pad">{[1,2,3,4,5,6,7,8,9].map((n)=><button key={n} onClick={()=>input(n)}>{n}</button>)}</div><div className="game-controls"><button onClick={hint}>Hint</button><button onClick={()=>input(0)}>Erase</button></div>{won&&!level&&<div className="win-banner">Puzzle complete!</div>}</div>
  }

  function BrickBreaker({ level, onLevelComplete }){
    const host=useRef(null);const [score,setScore]=useGameScore('brick-breaker')
    useEffect(()=>{
      if(!host.current)return
      let game
      let cancelled=false
      import('phaser').then(({default:Phaser})=>{
        if(cancelled||!host.current)return
        class Scene extends Phaser.Scene{
        create(){
          this.score=0
          this.lives=3
          this.physics.world.setBoundsCollision(true,true,true,false)
          this.paddle=this.add.rectangle(400,550,110,18,0x8b5cf6).setOrigin(.5)
          this.physics.add.existing(this.paddle,true)
          this.ball=this.add.circle(400,500,10,0x22d3ee)
          this.physics.add.existing(this.ball)
          this.ball.body.setCircle(10).setCollideWorldBounds(true,true,true,false).setBounce(1)
          this.ball.body.setVelocity(220,-300)
          this.bricks=this.physics.add.staticGroup()
          for(let r=0;r<(level ? level+2 : 5);r++)for(let c=0;c<9;c++)this.bricks.add(this.add.rectangle(80+c*80,100+r*38,66,24,[0xf97316,0xfacc15,0x22d3ee,0x8b5cf6,0xec4899,0x4ade80][r]))
          this.physics.add.collider(this.ball,this.bricks,(ball,brick)=>{
            brick.destroy();this.score+=10;setScore((v)=>v+10)
            if(this.bricks.countActive(true)===0){this.physics.pause();if(level)onLevelComplete();else this.add.text(400,300,'YOU WIN!',{fontSize:'32px',color:'#fff'}).setOrigin(.5)}
          })
          this.physics.add.collider(this.ball,this.paddle)
          this.cursors=this.input.keyboard.createCursorKeys()
          this.input.on('pointermove',(p)=>this.paddle.x=Phaser.Math.Clamp(p.x,55,745))
        }
        update(_time,delta){
          if(this.cursors.left.isDown)this.paddle.x-=delta*.5
          if(this.cursors.right.isDown)this.paddle.x+=delta*.5
          this.paddle.x=Phaser.Math.Clamp(this.paddle.x,55,745)
          this.paddle.body.updateFromGameObject()
          if(this.ball.y>610){this.lives--;if(this.lives<=0){this.physics.pause();this.add.text(400,300,'GAME OVER',{fontSize:'32px',color:'#fff'}).setOrigin(.5)}else{this.ball.setPosition(400,500);this.ball.body.reset(400,500);this.ball.body.setVelocity(220,-300)}}
        }
        }
        game=new Phaser.Game({type:Phaser.AUTO,parent:host.current,width:800,height:600,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},backgroundColor:'#11142d',physics:{default:'arcade',arcade:{gravity:{y:0}}},scene:Scene})
      })
      return()=>{cancelled=true;if(game)game.destroy(true)}
    },[level,onLevelComplete])
    return <div className="brick-host" ref={host}/>
  }

  function WordSearch({ level, onLevelComplete }){
    const words=['PLAY','GAME','FUN','WORD','PUZZLE','HERO','SCORE'].slice(0,level ? level+2 : 7)
    const size=10
    const [grid,setGrid]=useState([])
    const [found,setFound]=useState([])
    const [selected,setSelected]=useState([])
    const [showWin,setShowWin]=useState(false)
    const selection=useRef([])
    const restart=()=>{
      const g=Array.from({length:size},()=>Array(size).fill(''))
      let allPlaced=true
      words.forEach((word, wordIndex)=>{
        let placed=false
        if(level){Array.from(word).forEach((ch,k)=>{g[wordIndex][wordIndex%2 ? size-1-k : k]=ch});return}
        for(let tries=0;tries<500&&!placed;tries++){
          const horizontal=Math.random()<.5,reverse=Math.random()<.5
          const dr=horizontal?0:1,dc=horizontal?(Math.random()<.5?1:0):(reverse?-1:1)
          if(dr===0&&dc===0)continue
          const r0=Math.floor(Math.random()*size),c0=Math.floor(Math.random()*size)
          const r1=r0+dr*(word.length-1),c1=c0+dc*(word.length-1)
          if(r1<0||r1>=size||c1<0||c1>=size)continue
          if(Array.from(word).every((ch,k)=>{const r=r0+dr*k,c=c0+dc*k;return !g[r][c]||g[r][c]===ch})){
            Array.from(word).forEach((ch,k)=>{g[r0+dr*k][c0+dc*k]=ch});placed=true
          }
        }
        if(!placed)allPlaced=false
      })
      if(!allPlaced){
        g.forEach((row)=>row.fill(''))
        words.forEach((word,wordIndex)=>Array.from(word).forEach((ch,k)=>{g[wordIndex][wordIndex%2 ? size-1-k : k]=ch}))
      }
      const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
      for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(!g[r][c])g[r][c]=letters[Math.floor(Math.random()*letters.length)]
      selection.current=[];setGrid(g);setFound([]);setSelected([]);setShowWin(false)
    }
    useEffect(()=>restart(),[])
    useEffect(()=>{if(level&&found.length===words.length)onLevelComplete()},[found.length,level,onLevelComplete,words.length])
    const finish=()=>{const cells=selection.current;const text=cells.map(([r,c])=>grid[r]?.[c]).join('');const reverse=[...text].reverse().join('');const match=words.find((w)=>w===text||w===reverse);if(match&&!found.some((item)=>item.word===match)){setFound((f)=>[...f,{word:match,cells}]);if(!level&&found.length+1===words.length)setShowWin(true)}selection.current=[];setSelected([])}
    const enter=(event)=>{if(found.length===words.length)return;const cell=event.target.closest('[data-row]');if(!cell)return;selection.current=[[Number(cell.dataset.row),Number(cell.dataset.col)]];setSelected(selection.current);event.currentTarget.setPointerCapture(event.pointerId)}
    const hover=(event)=>{if(!selection.current.length)return;const cell=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-row]');if(!cell)return;const r=Number(cell.dataset.row),c=Number(cell.dataset.col);const [sr,sc]=selection.current[0];if(r!==sr&&c!==sc&&Math.abs(r-sr)!==Math.abs(c-sc))return;const steps=Math.max(Math.abs(r-sr),Math.abs(c-sc));selection.current=Array.from({length:steps+1},(_,k)=>[sr+Math.sign(r-sr)*k,sc+Math.sign(c-sc)*k]);setSelected(selection.current)}
    const isSelected=(r,c)=>selected.some(([sr,sc])=>sr===r&&sc===c)
    const foundCells=new Set(found.flatMap((item)=>item.cells.map(([r,c])=>`${r}-${c}`)))
    return <div className="word-search"><div className="word-list">{words.map((w)=><span className={found.some((item)=>item.word===w)?'found':''} key={w}>{w}</span>)}</div><div className="word-grid" onPointerDown={enter} onPointerMove={hover} onPointerUp={finish} onPointerCancel={()=>{selection.current=[];setSelected([])}}>{grid.map((row,r)=>row.map((ch,c)=><button key={`${r}-${c}`} data-row={r} data-col={c} className={`${foundCells.has(`${r}-${c}`)?'found ':''}${isSelected(r,c)?'selected':''}`}>{ch}</button>))}</div>{showWin&&<div className="word-complete" role="status"><div><span aria-hidden="true">✦</span><h2>Puzzle complete!</h2><p>You found all {words.length} words.</p><div className="word-complete-actions"><button type="button" onClick={()=>setShowWin(false)}>View puzzle</button><button type="button" onClick={restart}>Play again</button></div></div></div>}</div>
  }

  function Solitaire(){
    const suits=['♠','♥','♦','♣'];const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K']
      const create=()=>{const deck=[];suits.forEach((s,si)=>ranks.forEach((r,ri)=>deck.push({id:`${r}${s}`,rank:ri+1,suit:s,red:si===1||si===2})));for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}return deck}
    const [stock,setStock]=useState(()=>create());const [waste,setWaste]=useState([]);const [tableau,setTableau]=useState([]);const [foundations,setFoundations]=useState([[],[],[],[]])
    const restart=()=>{const deck=create();const cols=Array.from({length:7},(_,i)=>deck.splice(0,i+1).map((card,j)=>({...card,faceUp:j===i})));setStock(deck);setWaste([]);setTableau(cols);setFoundations([[],[],[],[]])}
    useEffect(()=>restart(),[])
    const draw=()=>{if(stock.length){const card=stock[stock.length-1];setStock((s)=>s.slice(0,-1));setWaste((w)=>[...w,{...card,faceUp:true}])}else setStock(waste.slice().reverse().map((c)=>({...c,faceUp:false})).reverse()),setWaste([])}
    const wasteToFoundation=()=>{const card=waste[waste.length-1];if(!card)return;const fi=suits.indexOf(card.suit);const pile=foundations[fi];if(card.rank===pile.length+1){setWaste((w)=>w.slice(0,-1));setFoundations((f)=>f.map((p,i)=>i===fi?[...p,card]:p))}}
    const wasteToTableau=(ti)=>{const card=waste[waste.length-1];if(!card)return;const pile=tableau[ti];const top=pile[pile.length-1];if((!top&&card.rank===13)||(top&&top.faceUp&&top.red!==card.red&&top.rank===card.rank+1)){setWaste((w)=>w.slice(0,-1));setTableau((t)=>t.map((p,i)=>i===ti?[...p,card]:p))}}
    const flip=(ci)=>setTableau((t)=>t.map((p,i)=>i===ci?p.map((c,j)=>j===p.length-1?{...c,faceUp:true}:c):p))
    return <div className="solitaire"><div className="solitaire-top"><button className="stock" onClick={draw}>🂠</button><button className="card waste" onClick={wasteToFoundation}>{waste.length?`${waste[waste.length-1].rank}${waste[waste.length-1].suit}`:''}</button><div className="foundations">{foundations.map((p,i)=><button key={i} onClick={wasteToFoundation} className={`card foundation f-${i}`}>{p.length?`${p[p.length-1].rank}${p[p.length-1].suit}`:'A'}</button>)}</div></div><div className="tableau">{tableau.map((pile,ci)=><div className="tableau-column" key={ci} onClick={()=>wasteToTableau(ci)}>{pile.map((c,j)=><button key={c.id} className={`card ${c.faceUp?(c.red?'red':''): 'back'}`} onClick={(e)=>{e.stopPropagation();if(j===pile.length-1&&!c.faceUp)flip(ci)}}>{c.faceUp?`${c.rank}${c.suit}`:'🂠'}</button>)}</div>)}</div></div>
  }

  export default function GameComponents({gameId}){
    const [round, setRound] = useState(0)
    const game=getGame(gameId)
    if(!game)return null
    const map={snake:<Snake/>,2048:<Two048/>, 'focus-circle':<FocusCircle/>, 'memory-match':<MemoryMatch/>, 'tic-tac-toe':<TicTacToe/>, 'reaction-test':<ReactionTest/>, minesweeper:<Minesweeper/>, sudoku:<Sudoku/>, 'brick-breaker':<BrickBreaker/>, 'word-search':<WordSearch/>, solitaire:<Solitaire/>, 'arrow-runner':<ArrowRunner/>, 'arrow-escape':<Suspense fallback={<div className="loading">Loading puzzle...</div>}><ArrowEscape/></Suspense>}
    return <GameLayout game={game} onRestart={gameId === 'arrow-escape' ? undefined : () => setRound((value) => value + 1)} instructions={gameInstructions[gameId]}><div className="game-content"><LevelStage key={gameId} gameId={gameId} restartSignal={round}>{map[gameId]}</LevelStage></div></GameLayout>
  }
