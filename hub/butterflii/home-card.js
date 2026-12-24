/* The Butterflii card on Family TV Home. Shown after Elsie's World until it has its own saved row in
   home_cards (made the first time it is changed in Control), which then decides words, place and hiding. */
(function(g){'use strict';
var card={label:'Butterflii Art Studio',dest:'butterflii',img:'/hub/butterflii/card.jpg',hero:'/hub/butterflii/home.jpg',heading:'Butterflii Art Studio',meta:'Original paintings by Elsie'};
g.FOSButterfliiCard={card:card,place:function(list,row){
 if(list.some(function(c){return c.dest==='butterflii';}))return list;
 var at=list.findIndex(function(c){return c.dest==='elsie';});list.splice(at<0?list.length:at+1,0,Object.assign({},card,row));return list;}};
})(window);
