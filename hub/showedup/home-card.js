/* The You Said Yes card (was You Showed Up, so its ids still say showedup) on Family TV Home: straight after Home until it has its own saved row in home_cards
   (made the first time it is changed in Control). The card and its art name and show nobody. */
(function(g){'use strict';
var card={label:'You Said Yes',dest:'showedup',img:'/hub/showedup/yes-card.jpg',hero:'/hub/showedup/yes-home.jpg',heading:'You Said Yes',meta:'A thank you to our production, media and worship teams'};
g.FOSShowedUpCard={card:card,place:function(list,row){
 if(list.some(function(c){return c.dest==='showedup';}))return list;
 var at=list.findIndex(function(c){return c.dest==='home';});list.splice(at+1,0,Object.assign({},card,row));return list;}};
})(window);
