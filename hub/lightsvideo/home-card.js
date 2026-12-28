/* The Leave the Lights On music video's card on Family TV Home, straight after Home. OK plays it.
   It shows from here until it has its own saved row (made the first time it is changed in Control). */
(function(g){'use strict';
var D='lightsvideo';
var card={label:'Lights On: The Video',dest:D,img:'/hub/lightsvideo/card.jpg',hero:'/hub/lightsvideo/hero.jpg',heading:'Leave the Lights On',meta:'The music video. Press OK to play'};
g.FOSLightsVideoCard={card:card,place:function(list,row){if(list.some(function(c){return c.dest===D;}))return list;var at=list.findIndex(function(c){return c.dest==='home';});list.splice(at+1,0,Object.assign({},card,row));return list;}};
})(window);
