/* The Grandma's Birthday card on Family TV Home: straight after Home until it has its own saved row in
   home_cards (made the first time it is changed in Control). The card art is drawn, with no family photos. */
(function(g){'use strict';
var card={label:"Grandma's Birthday",dest:'grandma',img:'/hub/grandma/card.jpg',hero:'/hub/grandma/home.jpg',heading:'Happy Birthday, Grandma',meta:'Films and photos of our queen'};
g.FOSGrandmaCard={card:card,place:function(list,row){
 if(list.some(function(c){return c.dest==='grandma';}))return list;
 var at=list.findIndex(function(c){return c.dest==='home';});list.splice(at+1,0,Object.assign({},card,row));return list;}};
})(window);
