/* The Look What We Made (2026 family film) card on Family TV Home: straight after Home until it has its own
   saved row in home_cards (made the first time it is changed in Control). The card and its art show nobody. */
(function(g){'use strict';
var D='roundup2026';
var card={label:'Look What We Made',dest:D,img:'/hub/roundup2026/card.jpg',hero:'/hub/roundup2026/home.jpg',heading:'Look What We Made',meta:'Our 2026 family film. Press OK to play'};
g.FOSRoundupCard={card:card,place:function(list,row){if(list.some(function(c){return c.dest===D;}))return list;var at=list.findIndex(function(c){return c.dest==='home';});list.splice(at+1,0,Object.assign({},card,row));return list;}};
})(window);
