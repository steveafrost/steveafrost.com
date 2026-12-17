// Source-space bank bounds and traced foreground foliage edge, shared by both renderers.
export const animalPatch={x:420,y:420,width:450,height:150};
// Local shrub/trunk pockets, not a blanket over the bank or drinking spots.
const covers=[
 'M450 420H538C542 430 548 438 543 447C552 455 551 465 543 472C551 480 549 491 542 497C549 504 547 514 537 516C529 522 520 516 514 520C505 524 496 518 488 521C479 523 472 516 466 519C458 518 452 513 450 507Z',
 'M570 420H657C665 428 669 436 663 444C673 451 672 462 663 469C672 476 671 487 662 493C670 500 669 510 656 513C644 520 632 513 620 518C607 521 595 513 582 518C574 516 570 509 570 502Z',
 'M650 420H741C748 429 753 437 747 447C756 455 754 466 744 473C753 480 752 491 743 497C750 504 747 514 733 514C720 520 708 512 695 516C682 520 667 512 656 516C652 511 650 504 650 496Z'
];
const exits=[
 'M636 470 C637 454 646 444 656 436 C666 430 678 434 686 442 C698 444 710 458 710 472 C710 486 706 496 698 502 C688 507 676 503 666 507 C654 510 645 506 638 502 C636 491 636 480 636 470Z',
 'M744 468 C745 452 752 442 760 435 C770 430 780 433 786 440 C797 443 813 456 815 472 C815 486 810 498 801 504 C790 509 780 504 769 507 C757 510 748 505 744 498 C744 490 744 480 744 468Z',
 'M766 468 C767 452 774 442 782 435 C792 430 802 434 808 441 C819 444 834 458 836 472 C836 486 830 498 821 504 C810 509 800 504 789 507 C777 510 768 505 766 498 C765 490 766 480 766 468Z'
];
export const forestEdge=covers[0];
export const woodlandRoutes=[
 {id:'white-flowers',start:[505,494],bend:[548,516],end:[600,536],cover:covers[0],exit:{bend:[642,523],end:[672,490]},exitCover:exits[0]},
 {id:'golden-thicket',start:[622,488],bend:[670,513],end:[708,534],cover:covers[1],exit:{bend:[744,523],end:[780,492]},exitCover:exits[1]},
 {id:'bridge-side-woods',start:[690,470],bend:[704,512],end:[728,533],cover:covers[2],exit:{bend:[762,522],end:[800,490]},exitCover:exits[2]}
];
export function nextRoute(previous,random=Math.random){const choices=woodlandRoutes.filter(r=>r.id!==previous);return choices[Math.floor(random()*choices.length)];}
