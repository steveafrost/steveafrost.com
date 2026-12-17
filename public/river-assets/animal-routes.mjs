// Source-space bank bounds and traced foreground foliage edge, shared by both renderers.
export const animalPatch={x:420,y:420,width:450,height:150};
// Local shrub/trunk pockets, not a blanket over the bank or drinking spots.
const covers=[
 'M450 420H538C542 430 548 438 543 447C552 455 551 465 543 472C551 480 549 491 542 497C549 504 547 514 537 516C529 522 520 516 514 520C505 524 496 518 488 521C479 523 472 516 466 519C458 518 452 513 450 507Z',
 'M570 420H657C665 428 669 436 663 444C673 451 672 462 663 469C672 476 671 487 662 493C670 500 669 510 656 513C644 520 632 513 620 518C607 521 595 513 582 518C574 516 570 509 570 502Z',
 'M650 420H741C748 429 753 437 747 447C756 455 754 466 744 473C753 480 752 491 743 497C750 504 747 514 733 514C720 520 708 512 695 516C682 520 667 512 656 516C652 511 650 504 650 496Z'
];
export const forestEdge=covers[0];
export const woodlandRoutes=[
 {id:'white-flowers',start:[505,494],bend:[548,516],end:[600,536],cover:covers[0]},
 {id:'golden-thicket',start:[622,488],bend:[670,513],end:[708,534],cover:covers[1]},
 {id:'bridge-side-woods',start:[700,486],bend:[748,510],end:[806,531],cover:covers[2]}
];
export function nextRoute(previous,random=Math.random){const choices=woodlandRoutes.filter(r=>r.id!==previous);return choices[Math.floor(random()*choices.length)];}
// A stylized yaw retains a readable silhouette instead of collapsing at cos(pi/2).
export function turnFacing(seconds){const t=Math.min(Math.max(seconds/.6,0),1),cos=Math.cos(Math.PI*t);return(cos>=0?1:-1)*(.78+.22*Math.abs(cos));}
