var q=globalThis,D=q.ShadowRoot&&(q.ShadyCSS===void 0||q.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,W=Symbol(),re=new WeakMap,E=class{constructor(i,e,t){if(this._$cssResult$=!0,t!==W)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=e}get styleSheet(){let i=this.o,e=this.t;if(D&&i===void 0){let t=e!==void 0&&e.length===1;t&&(i=re.get(e)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),t&&re.set(e,i))}return i}toString(){return this.cssText}},oe=o=>new E(typeof o=="string"?o:o+"",void 0,W),C=(o,...i)=>{let e=o.length===1?o[0]:i.reduce((t,s,n)=>t+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+o[n+1],o[0]);return new E(e,o,W)},ae=(o,i)=>{if(D)o.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of i){let t=document.createElement("style"),s=q.litNonce;s!==void 0&&t.setAttribute("nonce",s),t.textContent=e.cssText,o.appendChild(t)}},K=D?o=>o:o=>o instanceof CSSStyleSheet?(i=>{let e="";for(let t of i.cssRules)e+=t.cssText;return oe(e)})(o):o;var{is:Se,defineProperty:Ee,getOwnPropertyDescriptor:Ce,getOwnPropertyNames:Te,getOwnPropertySymbols:Me,getPrototypeOf:Pe}=Object,O=globalThis,le=O.trustedTypes,ze=le?le.emptyScript:"",Re=O.reactiveElementPolyfillSupport,T=(o,i)=>o,V={toAttribute(o,i){switch(i){case Boolean:o=o?ze:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,i){let e=o;switch(i){case Boolean:e=o!==null;break;case Number:e=o===null?null:Number(o);break;case Object:case Array:try{e=JSON.parse(o)}catch{e=null}}return e}},he=(o,i)=>!Se(o,i),de={attribute:!0,type:String,converter:V,reflect:!1,useDefault:!1,hasChanged:he};Symbol.metadata??=Symbol("metadata"),O.litPropertyMetadata??=new WeakMap;var $=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,e=de){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(i,e),!e.noAccessor){let t=Symbol(),s=this.getPropertyDescriptor(i,t,e);s!==void 0&&Ee(this.prototype,i,s)}}static getPropertyDescriptor(i,e,t){let{get:s,set:n}=Ce(this.prototype,i)??{get(){return this[e]},set(r){this[e]=r}};return{get:s,set(r){let l=s?.call(this);n?.call(this,r),this.requestUpdate(i,l,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??de}static _$Ei(){if(this.hasOwnProperty(T("elementProperties")))return;let i=Pe(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(T("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(T("properties"))){let e=this.properties,t=[...Te(e),...Me(e)];for(let s of t)this.createProperty(s,e[s])}let i=this[Symbol.metadata];if(i!==null){let e=litPropertyMetadata.get(i);if(e!==void 0)for(let[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let e=[];if(Array.isArray(i)){let t=new Set(i.flat(1/0).reverse());for(let s of t)e.unshift(K(s))}else i!==void 0&&e.push(K(i));return e}static _$Eu(i,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(i.set(t,this[t]),delete this[t]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ae(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,e,t){this._$AK(i,t)}_$ET(i,e){let t=this.constructor.elementProperties.get(i),s=this.constructor._$Eu(i,t);if(s!==void 0&&t.reflect===!0){let n=(t.converter?.toAttribute!==void 0?t.converter:V).toAttribute(e,t.type);this._$Em=i,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(i,e){let t=this.constructor,s=t._$Eh.get(i);if(s!==void 0&&this._$Em!==s){let n=t.getPropertyOptions(s),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:V;this._$Em=s;let l=r.fromAttribute(e,n.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(i,e,t,s=!1,n){if(i!==void 0){let r=this.constructor;if(s===!1&&(n=this[i]),t??=r.getPropertyOptions(i),!((t.hasChanged??he)(n,e)||t.useDefault&&t.reflect&&n===this._$Ej?.get(i)&&!this.hasAttribute(r._$Eu(i,t))))return;this.C(i,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,e,{useDefault:t,reflect:s,wrapped:n},r){t&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,r??e??this[i]),n!==!0||r!==void 0)||(this._$AL.has(i)||(this.hasUpdated||t||(e=void 0),this._$AL.set(i,e)),s===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[s,n]of t){let{wrapped:r}=n,l=this[s];r!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,n,l)}}let i=!1,e=this._$AL;try{i=this.shouldUpdate(e),i?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw i=!1,this._$EM(),t}i&&this._$AE(e)}willUpdate(i){}_$AE(i){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(i){}firstUpdated(i){}};$.elementStyles=[],$.shadowRootOptions={mode:"open"},$[T("elementProperties")]=new Map,$[T("finalized")]=new Map,Re?.({ReactiveElement:$}),(O.reactiveElementVersions??=[]).push("2.1.2");var Y=globalThis,ce=o=>o,I=Y.trustedTypes,pe=I?I.createPolicy("lit-html",{createHTML:o=>o}):void 0,ve="$lit$",y=`lit$${Math.random().toFixed(9).slice(2)}$`,$e="?"+y,Le=`<${$e}>`,k=document,P=()=>k.createComment(""),z=o=>o===null||typeof o!="object"&&typeof o!="function",ee=Array.isArray,Ue=o=>ee(o)||typeof o?.[Symbol.iterator]=="function",F=`[ 	
\f\r]`,M=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ue=/-->/g,ge=/>/g,x=RegExp(`>|${F}(?:([^\\s"'>=/]+)(${F}*=${F}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),me=/'/g,fe=/"/g,ye=/^(?:script|style|textarea|title)$/i,te=o=>(i,...e)=>({_$litType$:o,strings:i,values:e}),c=te(1),xe=te(2),Be=te(3),_=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),be=new WeakMap,w=k.createTreeWalker(k,129);function we(o,i){if(!ee(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return pe!==void 0?pe.createHTML(i):i}var He=(o,i)=>{let e=o.length-1,t=[],s,n=i===2?"<svg>":i===3?"<math>":"",r=M;for(let l=0;l<e;l++){let a=o[l],h,u,d=-1,g=0;for(;g<a.length&&(r.lastIndex=g,u=r.exec(a),u!==null);)g=r.lastIndex,r===M?u[1]==="!--"?r=ue:u[1]!==void 0?r=ge:u[2]!==void 0?(ye.test(u[2])&&(s=RegExp("</"+u[2],"g")),r=x):u[3]!==void 0&&(r=x):r===x?u[0]===">"?(r=s??M,d=-1):u[1]===void 0?d=-2:(d=r.lastIndex-u[2].length,h=u[1],r=u[3]===void 0?x:u[3]==='"'?fe:me):r===fe||r===me?r=x:r===ue||r===ge?r=M:(r=x,s=void 0);let m=r===x&&o[l+1].startsWith("/>")?" ":"";n+=r===M?a+Le:d>=0?(t.push(h),a.slice(0,d)+ve+a.slice(d)+y+m):a+y+(d===-2?l:m)}return[we(o,n+(o[e]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),t]},R=class o{constructor({strings:i,_$litType$:e},t){let s;this.parts=[];let n=0,r=0,l=i.length-1,a=this.parts,[h,u]=He(i,e);if(this.el=o.createElement(h,t),w.currentNode=this.el.content,e===2||e===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(s=w.nextNode())!==null&&a.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let d of s.getAttributeNames())if(d.endsWith(ve)){let g=u[r++],m=s.getAttribute(d).split(y),v=/([.?@])?(.*)/.exec(g);a.push({type:1,index:n,name:v[2],strings:m,ctor:v[1]==="."?Z:v[1]==="?"?G:v[1]==="@"?J:S}),s.removeAttribute(d)}else d.startsWith(y)&&(a.push({type:6,index:n}),s.removeAttribute(d));if(ye.test(s.tagName)){let d=s.textContent.split(y),g=d.length-1;if(g>0){s.textContent=I?I.emptyScript:"";for(let m=0;m<g;m++)s.append(d[m],P()),w.nextNode(),a.push({type:2,index:++n});s.append(d[g],P())}}}else if(s.nodeType===8)if(s.data===$e)a.push({type:2,index:n});else{let d=-1;for(;(d=s.data.indexOf(y,d+1))!==-1;)a.push({type:7,index:n}),d+=y.length-1}n++}}static createElement(i,e){let t=k.createElement("template");return t.innerHTML=i,t}};function A(o,i,e=o,t){if(i===_)return i;let s=t!==void 0?e._$Co?.[t]:e._$Cl,n=z(i)?void 0:i._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(o),s._$AT(o,e,t)),t!==void 0?(e._$Co??=[])[t]=s:e._$Cl=s),s!==void 0&&(i=A(o,s._$AS(o,i.values),s,t)),i}var Q=class{constructor(i,e){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:e},parts:t}=this._$AD,s=(i?.creationScope??k).importNode(e,!0);w.currentNode=s;let n=w.nextNode(),r=0,l=0,a=t[0];for(;a!==void 0;){if(r===a.index){let h;a.type===2?h=new L(n,n.nextSibling,this,i):a.type===1?h=new a.ctor(n,a.name,a.strings,this,i):a.type===6&&(h=new X(n,this,i)),this._$AV.push(h),a=t[++l]}r!==a?.index&&(n=w.nextNode(),r++)}return w.currentNode=k,s}p(i){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(i,t,e),e+=t.strings.length-2):t._$AI(i[e])),e++}},L=class o{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,e,t,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=e,this._$AM=t,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,e=this._$AM;return e!==void 0&&i?.nodeType===11&&(i=e.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,e=this){i=A(this,i,e),z(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==_&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):Ue(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&z(this._$AH)?this._$AA.nextSibling.data=i:this.T(k.createTextNode(i)),this._$AH=i}$(i){let{values:e,_$litType$:t}=i,s=typeof t=="number"?this._$AC(i):(t.el===void 0&&(t.el=R.createElement(we(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===s)this._$AH.p(e);else{let n=new Q(s,this),r=n.u(this.options);n.p(e),this.T(r),this._$AH=n}}_$AC(i){let e=be.get(i.strings);return e===void 0&&be.set(i.strings,e=new R(i)),e}k(i){ee(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,s=0;for(let n of i)s===e.length?e.push(t=new o(this.O(P()),this.O(P()),this,this.options)):t=e[s],t._$AI(n),s++;s<e.length&&(this._$AR(t&&t._$AB.nextSibling,s),e.length=s)}_$AR(i=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);i!==this._$AB;){let t=ce(i).nextSibling;ce(i).remove(),i=t}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},S=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,e,t,s,n){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=e,this._$AM=s,this.options=n,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(i,e=this,t,s){let n=this.strings,r=!1;if(n===void 0)i=A(this,i,e,0),r=!z(i)||i!==this._$AH&&i!==_,r&&(this._$AH=i);else{let l=i,a,h;for(i=n[0],a=0;a<n.length-1;a++)h=A(this,l[t+a],e,a),h===_&&(h=this._$AH[a]),r||=!z(h)||h!==this._$AH[a],h===p?i=p:i!==p&&(i+=(h??"")+n[a+1]),this._$AH[a]=h}r&&!s&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},Z=class extends S{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},G=class extends S{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},J=class extends S{constructor(i,e,t,s,n){super(i,e,t,s,n),this.type=5}_$AI(i,e=this){if((i=A(this,i,e,0)??p)===_)return;let t=this._$AH,s=i===p&&t!==p||i.capture!==t.capture||i.once!==t.once||i.passive!==t.passive,n=i!==p&&(t===p||s);s&&this.element.removeEventListener(this.name,this,t),n&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},X=class{constructor(i,e,t){this.element=i,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(i){A(this,i)}};var Ne=Y.litHtmlPolyfillSupport;Ne?.(R,L),(Y.litHtmlVersions??=[]).push("3.3.3");var ke=(o,i,e)=>{let t=e?.renderBefore??i,s=t._$litPart$;if(s===void 0){let n=e?.renderBefore??null;t._$litPart$=s=new L(i.insertBefore(P(),n),n,void 0,e??{})}return s._$AI(o),s};var ie=globalThis,b=class extends ${constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=ke(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return _}};b._$litElement$=!0,b.finalized=!0,ie.litElementHydrateSupport?.({LitElement:b});var qe=ie.litElementPolyfillSupport;qe?.({LitElement:b});(ie.litElementVersions??=[]).push("4.2.2");var _e=C`
  * {
    box-sizing: border-box;
  }
  :host {
    display: block;
    height: 100%;
    overflow: auto;
    margin: 0;
    background: var(--primary-background-color);
    color: var(--primary-text-color);
    font:
      15px/1.45 var(--ha-font-family-body, system-ui),
      sans-serif;
    --blue: var(--ls-blue);
    --line: var(--divider-color);
    --muted: var(--secondary-text-color);
  }
  button,
  input,
  select {
    font: inherit;
    color: inherit;
  }
  button {
    background: none;
    border: 0;
    cursor: pointer;
    font-weight: 550;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 22px;
    color: var(--blue);
  }
  button:hover {
    background: var(--ls-soft);
  }
  button:focus-visible,
  input:focus,
  select:focus {
    outline: 2px solid #009bd8;
  }
  svg {
    width: 21px;
    height: 21px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
    flex: none;
  }
  header,
  .card,
  dialog {
    background: var(--card-background-color);
  }
  header {
    border-bottom: 1px solid var(--line);
  }
  main,
  .bar {
    width: min(940px, 94%);
    margin: auto;
  }
  .bar,
  .row,
  .actions,
  nav,
  .search,
  .title {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .bar {
    height: 62px;
    color: var(--muted);
    font-size: 14px;
  }
  .bar strong {
    color: var(--primary-text-color);
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .tag {
    border-radius: 8px;
    padding: 4px 9px;
    background: #edf1f4;
    font-size: 12px;
    font-weight: 550;
  }
  main {
    padding: 32px 0 64px;
  }
  h1,
  h2,
  p {
    margin: 0;
  }
  h1 {
    font-size: 30px;
    font-weight: 600;
    letter-spacing: -0.9px;
  }
  h2 {
    font-size: 21px;
    font-weight: 550;
  }
  p,
  small {
    color: var(--muted);
    font-size: 14px;
  }
  small {
    display: block;
    margin-top: 3px;
  }
  .mark,
  .icon {
    display: grid;
    place-items: center;
    flex: none;
    border-radius: 50%;
    width: 44px;
    height: 44px;
    color: #956000;
    background: #fff3ce;
  }
  .mark {
    width: 58px;
    height: 58px;
    border-radius: 17px;
    background: #d9f2ff;
    color: #0079b5;
  }
  .mark svg {
    width: 34px;
    height: 34px;
  }
  .primary {
    background: #0079b4;
    color: white;
    padding: 11px 20px;
  }
  .primary:hover {
    background: #005e91;
  }
  nav {
    margin: 20px 0;
    border-bottom: 1px solid #d5dfe6;
    gap: 4px;
  }
  nav button {
    padding: 14px 18px;
    border-radius: 0;
    color: var(--muted);
    border-bottom: 3px solid transparent;
  }
  nav .active {
    color: var(--blue);
    border-color: #008cca;
  }
  input,
  select,
  .search {
    border: 1px solid #c8d2da;
    border-radius: 10px;
    padding: 11px;
    background: var(--card-background-color);
    min-width: 0;
    width: 100%;
  }
  .search {
    padding: 0 15px;
    color: var(--muted);
  }
  .search input {
    border: 0;
    background: transparent;
    padding-left: 0;
  }
  .card {
    border: 1px solid var(--line);
    border-radius: 16px;
    overflow: hidden;
    margin-top: 13px;
    box-shadow: 0 1px 2px #16263108;
  }
  .row {
    padding: 16px 20px;
  }
  .heading {
    width: 100%;
    border-radius: 0;
    text-align: left;
    color: inherit;
    justify-content: start;
    font-size: 17px;
  }
  .heading small {
    font-weight: 400;
  }
  .heading:hover,
  .binding:hover {
    background: var(--ls-soft);
  }
  .open {
    border-color: #99cbe4;
  }
  .open .heading {
    background: var(--ls-soft);
  }
  .code {
    color: var(--muted);
    font-size: 13px;
    margin-right: 8px;
    font-weight: 500;
  }
  .count {
    font-size: 14px;
    color: var(--muted);
    font-weight: 450;
  }
  .binding,
  .columns {
    display: grid;
    grid-template-columns: 1.55fr 1fr 0.75fr 34px;
    gap: 10px;
    align-items: center;
    border-top: 1px solid var(--line);
    padding: 11px 22px;
    width: 100%;
    border-radius: 0;
    text-align: left;
    color: inherit;
    font-weight: 400;
    font-size: 14px;
  }
  .binding b {
    font-weight: 550;
  }
  .columns {
    font-weight: 550;
    color: var(--muted);
    font-size: 12px;
    background: var(--ls-soft);
  }
  .binding svg {
    color: #647888;
    width: 18px;
  }
  .binding span {
    overflow-wrap: anywhere;
  }
  .actions {
    border-top: 1px solid var(--line);
    padding: 7px 12px;
    justify-content: space-between;
  }
  .plug {
    background: #edf1f5;
    color: #596d80;
  }
  .color {
    background: #ede6fd;
    color: #7154b2;
  }
  dialog {
    border: none;
    border-radius: 22px;
    padding: 24px;
    width: min(470px, 94%);
    color: inherit;
    box-shadow: 0 20px 70px #16263130;
  }
  dialog::backdrop {
    background: #0b192c66;
  }
  dialog p {
    margin: 6px 0 16px;
  }
  label {
    display: block;
    font-size: 14px;
    font-weight: 500;
    margin: 13px 0;
  }
  label input,
  label select {
    display: block;
    margin-top: 5px;
    font-weight: 400;
  }
  footer {
    display: flex;
    justify-content: end;
    gap: 6px;
    margin-top: 22px;
  }
  .danger {
    order: -1;
    color: #ba2929;
    margin-right: auto;
  }
  .period {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr 1fr 42px;
    align-items: center;
    padding: 18px;
    border-bottom: 1px solid var(--line);
  }
  .period:last-child {
    border: 0;
  }
  .period b {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .period:first-child {
    font-size: 13px;
    color: var(--muted);
  }
  .period svg {
    color: #007bb6;
  }
  .hint {
    padding: 16px 0;
  }
  .error {
    color: #ba2929;
  }
  #fields .row {
    padding: 0;
  }
  .plain {
    padding: 8px;
  }
  .info {
    font-size: 13px;
    text-align: center;
    margin-top: 26px;
  }
  @media (max-width: 650px) {
    main {
      padding-top: 18px;
    }
    .bar {
      gap: 6px;
      font-size: 12px;
    }
    .bar > svg:first-child,
    .mark,
    .columns {
      display: none;
    }
    h1 {
      font-size: 24px;
    }
    .row {
      padding: 12px;
      gap: 8px;
    }
    .icon {
      width: 35px;
      height: 35px;
    }
    .heading {
      font-size: 15px;
    }
    .count,
    small {
      font-size: 12px;
    }
    .heading .code {
      display: block;
    }
    .binding {
      grid-template-columns: 1fr 1fr 24px;
      padding: 12px;
      gap: 4px;
    }
    .binding b {
      grid-column: 1/3;
    }
    .binding svg {
      grid-column: 3;
      grid-row: 1/3;
    }
    .binding span {
      font-size: 13px;
      color: var(--muted);
    }
    .actions {
      padding: 5px;
      gap: 0;
    }
    button,
    .primary {
      font-size: 14px;
      padding: 10px;
    }
    .period {
      grid-template-columns: 1.3fr 1fr 0.9fr 1fr 28px;
      padding: 14px 7px;
      font-size: 13px;
    }
    .period b svg {
      display: none;
    }
    .period:first-child {
      font-size: 11px;
    }
    .title p {
      font-size: 12px;
    }
  }
  .binding,
  .columns {
    grid-template-columns: 1.75fr 0.8fr 0.8fr 1fr 22px;
  }
  .binding b {
    font-weight: 550;
  }
  .columns {
    font-weight: 600;
  }
  .binding small {
    font-size: 12px;
  }
  .switch {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0;
    cursor: pointer;
  }
  .switch input {
    appearance: none;
    flex: none;
    width: 44px;
    height: 25px;
    border: 0;
    border-radius: 20px;
    padding: 3px;
    margin: 0;
    background: #82919c;
    cursor: pointer;
  }
  .switch input:checked {
    background: #007ab5;
  }
  .switch input:before {
    display: block;
    content: "";
    background: var(--card-background-color);
    width: 19px;
    height: 19px;
    border-radius: 50%;
    transition: transform 0.15s;
  }
  .switch input:checked:before {
    transform: translateX(19px);
  }
  .switch input:disabled,
  button:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .schedule {
    border-top: 1px solid var(--line);
    background: var(--ls-soft);
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 20px;
    flex-wrap: wrap;
  }
  .schedule button {
    padding: 7px;
  }
  .schedule small {
    font-weight: 400;
  }
  .schedule label {
    flex: 1;
  }
  .note {
    padding: 12px 15px;
    border-radius: 12px;
    background: var(--ls-soft);
    color: var(--primary-text-color);
    font-size: 14px;
    margin: 12px 0;
  }
  .note button {
    padding: 2px;
  }
  .wrap {
    overflow-wrap: anywhere;
  }
  .panel {
    padding: 20px;
  }
  .panel h2 {
    font-size: 18px;
  }
  .panel .switch {
    font-size: 17px;
  }
  .panel p {
    margin-top: 7px;
  }
  .plot {
    width: calc(100% - 16px);
    margin-inline: 8px;
    height: 100px;
    margin: 16px 8px 0;
    display: block;
  }
  #scrub {
    padding: 0;
    accent-color: var(--blue);
    cursor: pointer;
    margin: 0;
    display: block;
  }
  .ticks {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: var(--muted);
  }
  .reading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .reading output {
    color: var(--blue);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .period b {
    overflow-wrap: anywhere;
    min-width: 0;
  }
  .period {
    gap: 6px;
  }
  details {
    margin-top: 14px;
    color: var(--muted);
    font-size: 14px;
  }
  summary {
    cursor: pointer;
    color: var(--blue);
    font-weight: 550;
  }
  #modal:has(#keys) {
    width: min(510px, 94%);
  }
  .choice {
    display: flex;
    align-items: center;
    padding: 11px 13px;
    border: 1px solid var(--line);
    gap: 10px;
    border-radius: 10px;
    cursor: pointer;
    margin: 6px 0;
  }
  .choice input {
    width: auto;
    margin: 0;
    accent-color: var(--blue);
  }
  .choice:has(:checked) {
    background: var(--ls-soft);
    border-color: #168ecc;
  }
  .choice:has(:disabled) {
    background: var(--ls-soft);
    color: #627480;
    cursor: default;
  }
  .choice small {
    margin: 0;
    font-size: 13px;
    text-align: right;
  }
  fieldset {
    border: 0;
    padding: 0;
    margin: 0;
  }
  legend {
    font-size: 14px;
    font-weight: 550;
  }
  #fields p {
    margin: 12px 0;
  }
  .plain {
    white-space: nowrap;
  }
  #lens {
    display: flex;
  }
  @media (max-width: 650px) {
    .binding > span:nth-child(3)::before,
    .binding > span:nth-child(4)::before {
      display: block;
      color: var(--secondary-text-color);
      font-weight: 600;
      font-size: 11px;
    }
    .binding > span:nth-child(3)::before {
      content: "Press";
    }
    .binding > span:nth-child(4)::before {
      content: "Hold";
    }
    .binding > span:nth-child(2) {
      font-weight: 550;
      color: var(--primary-text-color);
    }
    .binding {
      grid-template-columns: 1fr 1fr 1.15fr 21px;
      gap: 5px;
      font-size: 14px;
    }
    .binding b {
      grid-column: 1/4;
    }
    .binding svg {
      grid-column: 4;
      grid-row: 1/3;
    }
    .binding span {
      font-size: 12px;
    }
    .binding small {
      display: inline;
      margin-left: 6px;
    }
    .schedule {
      padding: 13px;
      gap: 6px;
    }
    .schedule .switch {
      flex-basis: 100%;
    }
    .schedule button {
      margin-left: auto;
    }
    .panel {
      padding: 14px;
    }
    .period {
      gap: 3px;
      grid-template-columns: 1.2fr 1fr 1fr 1fr 26px;
    }
    .period button {
      padding: 3px;
    }
    .heading .count {
      font-size: 0;
    }
    .count strong {
      font-size: 13px;
      background: #e6edf2;
      padding: 3px 8px;
      border-radius: 14px;
    }
    dialog {
      padding: 16px;
    }
    .bar {
      height: 50px;
    }
    .bar svg {
      width: 14px;
    }
    .tag {
      padding: 3px 5px;
    }
  }

  :host {
    --ls-blue: color-mix(
      in srgb,
      var(--primary-color) 70%,
      var(--primary-text-color)
    );
    --ls-soft: color-mix(
      in srgb,
      var(--primary-color) 7%,
      var(--card-background-color)
    );
  }
  header {
    display: flex;
    align-items: center;
    padding: 6px 12px;
    gap: 12px;
  }
  header span {
    flex: 1;
    font-size: 18px;
  }
  dialog {
    max-height: 90vh;
    color: var(--primary-text-color);
  }
  .switch input:before {
    background: white;
  }
  .switch input:disabled {
    opacity: 0.55;
  }
  input[type="radio"] {
    width: auto;
  }
  .choice:has(:disabled) {
    color: var(--secondary-text-color);
  }
  .period svg {
    color: var(--blue);
  }
  .binding ha-icon {
    color: var(--muted);
    --mdc-icon-size: 18px;
  }
  .heading .count {
    white-space: nowrap;
  }
  .error {
    color: var(--error-color);
  }
  button[disabled] {
    opacity: 0.5;
  }
  .preview {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  @media (max-width: 650px) {
    .binding ha-icon {
      grid-row: 1/3;
      grid-column: 4;
    }
    .count strong {
      color: #394954;
    }
    .title h1 {
      font-size: 21px;
    }
  }
  .room > summary {
    padding: 10px 0;
    font-size: 15px;
  }
  .room {
    margin: 12px 0;
  }
  .room article:first-of-type {
    margin-top: 0;
  }
  .event,
  .testrow {
    display: grid;
    align-items: center;
    gap: 12px;
    margin: 6px 0;
    padding: 8px 0;
  }
  .event {
    grid-template-columns: 75px 1fr 1fr 1.1fr;
    border-top: 1px solid var(--divider-color);
    overflow-wrap: anywhere;
  }
  .testrow {
    grid-template-columns: 1fr 78px 90px;
  }
  .testrow small {
    font-weight: 400;
  }
  .warning,
  .related {
    background: var(--ls-soft);
    padding: 10px 16px;
    font-size: 13px;
    border-left: 3px solid var(--primary-color);
    overflow-wrap: anywhere;
  }
  .warning {
    background: color-mix(in srgb, #ffb122 12%, var(--card-background-color));
    border-color: #e59115;
  }
  .warning a,
  .related a {
    color: var(--ls-blue);
  }
  .problem {
    font-weight: 550;
    color: light-dark(#92540c, #ffcd77);
  }
  .identify {
    background: var(--ls-soft);
    margin-bottom: 8px;
  }
  dialog {
    max-height: 92dvh;
    overflow-y: auto;
  }
  dialog footer {
    background: var(--card-background-color);
    position: sticky;
    bottom: -18px;
    padding: 12px 0;
  }
  @media (max-width: 650px) {
    nav button {
      padding: 12px 8px;
      font-size: 13px;
    }
    .event {
      grid-template-columns: 1fr 1fr;
    }
    .testrow {
      grid-template-columns: 1fr 65px 72px;
      gap: 5px;
    }
    .testrow label {
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .testrow button {
      padding: 4px;
    }
    .testrow small {
      font-size: 11px;
    }
  }
`;function U(o){return o.toLowerCase().replaceAll("\xE5","aa").replaceAll("\xF8","oe").replaceAll("\xE6","ae").normalize("NFD").replace(/\p{M}/gu,"").trim()}var se=class extends b{constructor(){super(...arguments);this.items=[];this.label="";this.selected="";this.query="";this.index=0;this.open=!1}static{this.properties={items:{attribute:!1},label:{},selected:{},query:{state:!0},index:{state:!0},open:{state:!0}}}static{this.styles=C`
    :host {
      display: block;
      margin: 16px 0;
      font: inherit;
    }
    input {
      font: inherit;
      background: var(--card-background-color);
      color: inherit;
      border: 1px solid var(--divider-color);
      border-radius: 10px;
      width: 100%;
      padding: 12px;
      box-sizing: border-box;
      margin: 6px 0;
    }
    input:focus {
      outline: 2px solid var(--primary-color);
    }
    [role="listbox"] {
      border: 1px solid var(--divider-color);
      border-radius: 10px;
      overflow: auto;
      max-height: min(230px, 30vh);
    }
    [role="option"],
    p {
      padding: 9px 12px;
      cursor: pointer;
    }
    [role="option"]:hover,
    [aria-selected="true"] {
      background: var(--ls-soft);
    }
    small {
      display: block;
      color: var(--secondary-text-color);
      margin-top: 3px;
    }
  `}get results(){let e=U(this.query).split(/\s+/);return this.items.filter(t=>e.every(s=>U(t.name+" "+t.detail+" "+t.terms).includes(s)))}choose(e){this.open=!1,this.query="",this.index=0,this.dispatchEvent(new CustomEvent("pick",{detail:e.value}))}key(e){let t=this.results;if(e.key==="Escape"&&this.open){e.preventDefault(),e.stopPropagation(),this.open=!1,this.query="";return}if(e.key==="Enter"&&this.open){e.preventDefault(),t[this.index]&&this.choose(t[this.index]);return}(e.key==="ArrowUp"||e.key==="ArrowDown")&&(e.preventDefault(),this.index=this.open?Math.max(0,Math.min(t.length-1,this.index+(e.key==="ArrowUp"?-1:1))):0,this.open=!0,this.updateComplete.then(()=>this.renderRoot.querySelector("[aria-selected=true]")?.scrollIntoView({block:"nearest"})))}render(){let e=this.items.find(t=>t.value===this.selected);return c`<label
        >${this.label}<input
          role="combobox"
          autocomplete="off"
          aria-autocomplete="list"
          aria-controls="choices"
          aria-expanded=${this.open}
          aria-activedescendant=${this.open?"choice"+this.index:""}
          placeholder=${"Search "+this.label.toLowerCase()+"s"}
          .value=${this.open?this.query:e?.name??""}
          @focus=${()=>{this.open=!0,this.index=0}}
          @click=${()=>this.open=!0}
          @input=${t=>{this.query=t.target.value,this.index=0,this.open=!0}}
          @keydown=${this.key}
          @blur=${()=>window.setTimeout(()=>{this.matches(":focus-within")||(this.open=!1,this.query="")},150)}
      /></label>
      ${this.open?c`<div id="choices" role="listbox">${this.results.length?this.results.map((t,s)=>c`<div id=${"choice"+s} role="option" aria-selected=${this.index===s} @mousedown=${n=>n.preventDefault()} @click=${()=>this.choose(t)}>${t.name}<small>${t.detail}</small></div>`):c`<p>No matching ${this.label.toLowerCase()}s</p>`}</div>`:null}`}};customElements.define("source-search",se);var B=o=>o.charAt(0).toUpperCase()+o.slice(1),H=o=>o==="pair"?"Up + Down":Number(o)?"Key "+o:B(o),j=o=>Number(o.start.slice(0,2))*60+Number(o.start.slice(3)),f=o=>c`<ha-icon .icon=${"mdi:"+o}></ha-icon>`,ne=class extends b{constructor(){super(...arguments);this.error="";this.query="";this.tab="lights";this.expanded="";this.device="";this.newLight="";this.busy=!1;this.minute=1325;this.level=0;this.testIndex=-1;this.testing="";this.pending=Promise.resolve();this.debounce=0;this.expiry=0;this.timer=0;this.polls=0;this.polling=!1;this.collapsed=new Set;this.key="";this.confirming=!1;this.listening=0;this.detected="";this.afterSeq=0}static{this.styles=_e}static{this.properties={hass:{attribute:!1},data:{state:!0},error:{state:!0},query:{state:!0},tab:{state:!0},expanded:{state:!0},editor:{state:!0},device:{state:!0},newLight:{state:!0},busy:{state:!0},minute:{state:!0},key:{state:!0},confirming:{state:!0},listening:{state:!0},detected:{state:!0},level:{state:!0},testIndex:{state:!0}}}get config(){return this.data.settings}get dialog(){return this.renderRoot.querySelector("dialog")}get available(){return this.data.lights.filter(e=>e.available&&!this.config.lights.some(t=>t.id===e.id)).sort((e,t)=>e.name.localeCompare(t.name))}info(e){return this.data.lights.find(t=>t.id===e)}controller(e){return this.data.controllers.find(t=>t.ieee===e)}firstUpdated(){this.load()}async load(e){if(!this.busy){this.busy=!0,this.error="";try{this.data=await this.hass.callWS(e?{type:"light_sources/save",settings:e,revision:this.data.revision}:{type:"light_sources/inventory"}),this.editor&&this.close()}catch(t){this.error=t.message||"Unable to reach Light Sources. Refresh to retry."}finally{this.busy=!1,this.requestUpdate()}}}async edit(e){this.error="";let t=e.kind==="button"&&e.index!==void 0?this.config.lights.find(s=>s.id===e.id)?.buttons[e.index]:void 0;this.pick(t?.ieee??"",t?.key),this.newLight="",this.editor=e,await this.updateComplete,this.dialog.showModal(),(e.kind==="add"||e.kind==="button"&&e.index===void 0)&&this.dialog.querySelector("source-search")?.shadowRoot?.querySelector("input")?.focus()}async close(){this.listening=0,await this.stopTesting()&&(this.dialog.close(),this.editor=void 0,this.error="")}toggle(e){let t=structuredClone(this.config);if(e){let s=t.lights.find(n=>n.id===e);s.enabled=!s.enabled}else t.enabled=!t.enabled;this.load(t)}async submit(e,t=!1){e.preventDefault();let s=new FormData(e.currentTarget),n=a=>String(s.get(a)??""),r=this.editor,l=structuredClone(this.config);if(r.kind==="add"){let a=this.newLight;if(!a)return;l.lights.push({id:a,buttons:[],enabled:this.info(a).dim&&s.has("enabled"),overrides:{}}),this.expanded=a,this.query=""}else if(r.kind==="period"){let a=r.index??l.periods.length,h=l.periods[a],u={name:n("name").trim(),start:n("start"),brightness:+n("brightness"),kelvin:+n("kelvin")};if(t?l.periods.splice(a,1):l.periods[a]=u,h)for(let d of l.lights){let g=Object.entries(d.overrides);d.overrides=Object.fromEntries(g.filter(([m])=>!t||m!==h.name).map(([m,v])=>[m===h.name?u.name:m,v]))}}else{let a=l.lights.find(h=>h.id===r.id);if(r.kind==="remove"&&l.lights.splice(l.lights.indexOf(a),1),r.kind==="brightness"&&(a.overrides=Object.fromEntries(l.periods.flatMap((h,u)=>n(String(u))?[[h.name,+n(String(u))]]:[]))),r.kind==="button")if(t)a.buttons.splice(r.index,1);else{let h=this.controller(this.device);if(!h||!n("key"))return;let u=r.index===void 0?void 0:this.config.lights.find(g=>g.id===r.id).buttons[r.index],d=this.owner(h.ieee,n("key"),u);if(d&&!this.confirming){this.confirming=!0;return}if(d){let g=l.lights.find(m=>m.id===d.id);g.buttons=g.buttons.filter(m=>m.ieee!==h.ieee||m.key!==n("key"))}a.buttons[r.index??a.buttons.length]={device_id:h.device_id,ieee:h.ieee,key:n("key"),behavior:n("behavior")||"toggle"}}}await this.stopTesting()&&this.load(l)}owner(e,t,s){return this.config.lights.find(n=>n.buttons.some(r=>r!==s&&r.ieee===e&&r.key===t))}connectedCallback(){super.connectedCallback(),this.timer=window.setInterval(()=>{this.poll()},1e3)}disconnectedCallback(){window.clearInterval(this.timer),this.stopTesting(),super.disconnectedCallback()}async poll(){if(!this.hass||this.busy||this.polling||document.hidden||this.editor&&!this.listening||!this.listening&&++this.polls%4!==0)return;this.polling=!0;let e=this.data;try{let t=await this.hass.callWS({type:"light_sources/inventory"});if(this.busy||this.data!==e)return;if(!this.editor){this.data=t;return}if(!this.listening)return;let s=t.events.find(n=>n.seq>this.afterSeq&&n.key&&!n.gesture.endsWith("release")&&n.gesture!=="brightness_stop");s&&this.controller(s.ieee)?(this.pick(s.ieee,s.key),this.detected="Detected "+s.controller+" \xB7 "+H(s.key)):Date.now()>this.listening&&(this.listening=0,this.detected="No supported gesture detected. Try again.")}catch{this.error="Could not refresh Light Sources. Check your connection."}finally{this.polling=!1}}async identify(){if(this.listening){this.listening=0;return}let e=this.editor;try{let t=await this.hass.callWS({type:"light_sources/inventory"});if(this.editor!==e)return;this.afterSeq=t.events[0]?.seq??0,this.detected="",this.listening=Date.now()+2e4}catch{this.error="Could not start identification."}}pick(e,t=""){this.device=e,this.key=t,this.listening=0,this.detected="",this.confirming=!1}async resume(e){try{await this.hass.callWS({type:"light_sources/control",action:"resume",uid:e}),await this.load()}catch(t){this.error=t.message}}async stopTesting(){clearTimeout(this.debounce),clearTimeout(this.expiry);let e=this.testing;if(this.testing="",this.testIndex=-1,!e)return!0;try{return await this.pending,await this.hass.callWS({type:"light_sources/control",action:"stop",uid:e}),!0}catch(t){return this.error=t.message,!1}}preview(e,t,s){let n=this.config.periods[t].name;if(!Number.isInteger(s)||s<1||s>100){this.error="Choose a brightness from 1 to 100%.";return}this.error="",this.testing=e,this.testIndex=t,this.level=s,clearTimeout(this.expiry),this.expiry=window.setTimeout(()=>{this.stopTesting()},59e3),clearTimeout(this.debounce),this.debounce=window.setTimeout(()=>{this.pending=this.pending.then(async()=>{if(!(this.testing!==e||this.testIndex!==t||this.level!==s))try{await this.hass.callWS({type:"light_sources/control",action:"preview",uid:e,period:n,level:s})}catch(r){this.error=r.message}})},100)}brightness(e){return c`${this.config.periods.map((t,s)=>c` <div class="testrow">
              <label
                >${t.name}<small
                  >${t.start} · ${t.brightness}% default</small
                ></label
              >
              <input
                aria-label=${t.name+" brightness"}
                type="number"
                name=${s}
                min="1"
                max="100"
                placeholder=${t.brightness+"%"}
                .value=${String(Object.hasOwn(e.overrides,t.name)?e.overrides[t.name]:"")}
                @input=${n=>{let r=n.target;this.testIndex===s&&r.validity.valid&&this.preview(e.id,s,Number(r.value||t.brightness))}}
              />
              <button
                type="button"
                @click=${()=>this.preview(e.id,s,Number(this.dialog.querySelector('input[name="'+s+'"]')?.value||t.brightness))}
              >
                ${f("play-outline")}Test
              </button>
            </div>
            ${this.testIndex===s?c`<div class="note">
                    <strong
                      >Testing ${t.name} ·
                      ${this.level}%${this.info(e.id)?.color?" \xB7 "+t.kelvin+" K":""}</strong
                    >
                    <input
                      type="range"
                      min="1"
                      max="100"
                      aria-label="Test brightness"
                      .value=${String(this.level)}
                      @input=${n=>{let r=n.target.value;this.dialog.querySelector('input[name="'+s+'"]').value=r,this.preview(e.id,s,+r)}}
                    />
                    <button type="button" @click=${()=>this.stopTesting()}>
                      Stop testing
                    </button>
                  </div>`:p}`)}
      <small
        >Test uses unsaved values and may turn on this light. Stop, save or
        cancel to restore its original state. Tests stop after one minute of
        inactivity.</small
      >`}warnings(e,t,s){return e?e.automations.map(n=>{let r=n.gestures.some(l=>e.gestures[l]===t&&(s||!/hold|release|brightness_/.test(l)));return c`<div class=${r&&n.enabled?"warning":"related"}>
        <strong
          >${r?"Matching trigger":"Same controller"} ·
          ${n.enabled?"Enabled":"Disabled"}</strong
        >
        <div>
          ${n.name} ·
          <a
            target="_blank"
            rel="noopener"
            href=${n.id?"/config/automation/edit/"+encodeURIComponent(n.id):"/config/automation/dashboard"}
            >View automation ↗</a
          >
        </div>
      </div>`}):p}issues(e){let t=[];return this.info(e.id)?this.info(e.id)?.available||t.push("Light unavailable"):t.push("Light removed"),e.buttons.length&&(this.data?.mqtt?this.data.received?e.buttons.some(s=>!this.controller(s.ieee)?.keys.includes(s.key))&&t.push("Binding needs repair"):t.push("Waiting for inventory"):t.push("MQTT disconnected"),e.buttons.some(s=>{let n=this.controller(s.ieee);return n?.automations.some(r=>r.enabled&&r.gestures.some(l=>n.gestures[l]===s.key&&(this.info(e.id)?.dim||!/hold|release|brightness_/.test(l))))})&&t.push("Automation overlap")),t.join(" \xB7 ")}buttonForm(e,t){let s=this.info(e.id)?.area,n=[...this.data.controllers].sort((d,g)=>+(!!s&&g.area===s)-+(!!s&&d.area===s)||d.name.localeCompare(g.name)),r=this.controller(this.device),l=r?.keys.includes("pair"),a=r?.model==="QUAD-ZIG-SW",h=this.owner(this.device,this.key,t),u=n.map(d=>({value:d.ieee,name:d.name,detail:[d.area,d.model,d.keys.filter(g=>!this.owner(d.ieee,g,t)).length+" of "+d.keys.length+" available"].filter(Boolean).join(" \xB7 "),terms:d.device_id+" "+d.ieee}));return c`<source-search
        label="Controller"
        .selected=${this.device}
        .items=${u}
        @pick=${d=>this.pick(d.detail)}
      ></source-search>
      <button class="identify" type="button" @click=${this.identify}>
        ${f("gesture-tap-button")}${this.listening?"Stop listening":"Identify by pressing a button"}
      </button>
      <small role="status"
        >${this.listening?"Press a key now. Existing actions will still run.":this.detected}</small
      >
      ${r?c` <fieldset>
                <legend>${l||a?"Key":"Gesture"}</legend>
                ${r.keys.map(d=>{let g=this.owner(r.ieee,d,t);return c`<label class="choice"
                    ><input
                      type="radio"
                      name="key"
                      value=${d}
                      required
                      .checked=${this.key===d}
                      @change=${()=>{this.key=d,this.confirming=!1}}
                    />
                    <span class="grow">${H(d)}</span
                    ><small
                      >${g?"Assigned to "+(this.info(g.id)?.name??"removed light"):"Available"}</small
                    ></label
                  >`})}
              </fieldset>
              ${l?p:c`<label
                      >Press behaviour<select name="behavior">
                        ${["toggle","on","off"].map(d=>c`<option .selected=${t?.behavior===d} value=${d}>${B(d)}</option>`)}
                      </select></label
                    >`}
              <small
                >${l?"Up turns on and Down turns off. Arrows stay free.":a?"Double and triple presses stay free.":"Long is a press. Each gesture can control a different light."}
                ${this.info(e.id)?.dim&&(l||a)?"Hold to dim. From off, hold to brighten from minimum. Release to stop.":""}</small
              >
              ${h?c`<div class="warning">
                      <b>Button already assigned</b>
                      <div>
                        Moving ${r.name} · ${H(this.key)} will remove it
                        from
                        ${this.info(h.id)?.name??"the previous light"} and
                        assign it to
                        ${this.info(e.id)?.name}.${t?" This replaces the binding being edited.":""}
                      </div>
                    </div>`:p}
              ${this.warnings(r,this.key,!!this.info(e.id)?.dim)}
              <small
                >${this.data.automations?"Checks cover visible triggers and controller references. Templates may hide other matches.":"Automation checks unavailable."}
                Existing automations remain active.</small
              >`:t?c`<p>Choose a controller to repair this binding.</p>`:p}`}group(e){let t=new Map;for(let s of e){let n=this.info(s.id)?.area||"Unassigned";t.has(n)||t.set(n,[]),t.get(n).push(s)}return[...t].sort(([s],[n])=>s.localeCompare(n)).map(([s,n])=>c`<details
            class="room"
            .open=${!!this.query||!this.collapsed.has(s)}
            @toggle=${r=>{this.query||(r.target.open?this.collapsed.delete(s):this.collapsed.add(s))}}
          >
            <summary>${s} · ${n.length}</summary>
            ${n.map(r=>this.card(r))}
          </details>`)}diagnostics(){let e=this.data;return c`<section class="card panel">
        <h2>Connection health</h2>
        <p>MQTT · ${e.mqtt?"Connected":"Disconnected"}</p>
        <p>Zigbee2MQTT inventory · ${e.received?"Received":"Waiting"}</p>
        <p>
          Automation checks · ${e.automations?"Available":"Unavailable"}
        </p>
        ${this.config.lights.filter(t=>this.issues(t)).map(t=>c`<button
                @click=${()=>{this.tab="lights",this.query="",this.collapsed.clear(),this.expanded=t.id}}
              >
                ${this.info(t.id)?.name??"Removed light"} · ${this.issues(t)}
              </button>`)}
      </section>
      <section class="card panel">
        <h2>Recent activity</h2>
        <p>Last 20 button events · Cleared on restart</p>
        ${e.events.length?e.events.map(t=>c`<div class="event"><small>${t.time}</small><b>${t.controller}</b><span>${t.gesture}</span><span>${t.result}</span></div>`):c`<p>No button activity yet.</p>`}
      </section>`}modal(){let e=this.editor;if(!e)return p;let t="",s=p,n=!1,r=!1;if(e.kind==="add")t="Add light",r=!this.newLight,s=this.available.length?c` <source-search
              label="Light"
              .selected=${this.newLight}
              .items=${this.available.map(l=>({value:l.id,name:l.name,detail:[l.area,l.dim?"Dimmable":"On/off",l.entity].filter(Boolean).join(" \xB7 "),terms:l.id}))}
              @pick=${l=>this.newLight=l.detail}
            ></source-search>
            ${this.info(this.newLight)?.dim?c`<label class="switch"
                    ><input
                      type="checkbox"
                      role="switch"
                      name="enabled"
                      checked
                    /><span
                      >Day periods<small
                        >${this.config.enabled?"If this light is on, apply the current schedule when saved.":"Paused by the global switch."}</small
                      ></span
                    ></label
                  >`:p}`:c`<p>No other available lights. Refresh after discovery.</p>`;else if(e.kind==="period"){let l=e.index===void 0?void 0:this.config.periods[e.index];t=l?"Edit period":"Add period",n=!!l&&this.config.periods.length>1,s=c`<p>Home Assistant local time · 15-minute fade</p>
        <label
          >Name<input
            name="name"
            required
            maxlength="128"
            .value=${l?.name??""}
        /></label>
        <label
          >Starts<input
            name="start"
            type="time"
            required
            .value=${l?.start??""}
        /></label>
        <label
          >Brightness (%)<input
            type="number"
            name="brightness"
            min="1"
            max="100"
            required
            .value=${String(l?.brightness??50)}
        /></label>
        <label
          >Colour temperature (K)<input
            type="number"
            name="kelvin"
            min="2020"
            max="6329"
            required
            .value=${String(l?.kelvin??3e3)}
        /></label>`}else{let l=this.config.lights.find(h=>h.id===e.id),a=this.info(e.id)?.name??e.id;if(e.kind==="remove")t="Remove "+a+"?",s=c`<p>
          Remove its bindings and settings from Light Sources. The light stays
          in Home Assistant.
        </p>`;else if(e.kind==="brightness")t="Brightness",s=c`<p>${a} · Leave blank to use the period default.</p>
          ${this.brightness(l)}`;else{let h=e.index===void 0?void 0:l.buttons[e.index];t=h?"Edit button":"Add button",n=!!h;let u=this.controller(this.device);r=!u||!this.key||!u.keys.includes(this.key)||!!this.listening,this.confirming&&(t="Confirm reassignment"),s=c`<p>${a}</p>
          ${this.buttonForm(l,h)}`}}return c`<form
      @submit=${l=>this.submit(l,l.submitter?.id==="delete")}
    >
      <h2 id="editor-title">${t}</h2>
      ${s}
      <div role="alert" class="error">${this.error}</div>
      <footer>
        <button type="button" @click=${this.close}>Cancel</button
        ><button class="primary" ?disabled=${r||this.busy}>
          ${e.kind==="remove"?"Remove":this.confirming?"Move binding":"Save"}
        </button>
        ${n?c`<button class="danger" id="delete" formnovalidate ?disabled=${this.busy}>Remove</button>`:p}
      </footer>
    </form>`}card(e){let t=this.info(e.id),s=this.expanded===e.id,n=t?.dim,r=e.enabled&&this.config.enabled,l=this.issues(e),a=t?.available?[B(t.state),t.level?t.level+"%":"",r?t.state==="off"?"Next turn-on "+t.target+"%"+(t.recall?" \xB7 Recall":"")+(t.kelvin?" \xB7 "+t.kelvin+" K":""):t.manual?"Manual":"Automatic \xB7 "+t.period:"Button control only"].filter(Boolean).join(" \xB7 "):"";return c`<article class=${s?"card open":"card"}>
      <button
        class="row heading"
        aria-expanded=${String(s)}
        @click=${()=>this.expanded=s?"":e.id}
      >
        <span class=${"icon "+(n?t?.color?"color":"":"plug")}
          >${f(n?"lightbulb-outline":"power-plug-outline")}</span
        >
        <span class="grow"
          >${t?.name??"Removed light"}<small>${a}</small>${l?c`<small class="problem">${l}</small>`:p}</span
        >
        <span class="count"
          ><strong>${e.buttons.length}</strong>
          binding${e.buttons.length===1?"":"s"}</span
        >${f(s?"chevron-up":"chevron-down")}
      </button>
      ${s?c` ${r&&t?.state==="on"?c`<div class="actions"><small>Automatic target · ${t.target}%${t.kelvin?" \xB7 "+t.kelvin+" K":""}</small>${t.manual?c`<button @click=${()=>this.resume(e.id)}>Resume schedule</button>`:p}</div>`:p}
              ${e.buttons.length?c`<div class="columns"><span>Controller</span><span>Key / gesture</span><span>Press</span><span>Hold</span></div>`:c`<p class="row">No buttons assigned yet.</p>`}
              ${e.buttons.map((h,u)=>{let d=this.controller(h.ieee),g=h.key==="pair";return c`<button
                    class="binding"
                    @click=${()=>this.edit({kind:"button",id:e.id,index:u})}
                  >
                    <b
                      >${d?.name??"Unavailable controller"}<small
                        >${d?.model??h.ieee}</small
                      ></b
                    ><span>${H(h.key)}</span
                    ><span>${g?"On / Off":B(h.behavior)}</span
                    ><span
                      >${n?g?"Brighten / Dim":Number(h.key)?"Alternate":"\u2014":"\u2014"}</span
                    >${f("pencil-outline")}</button
                  >${this.warnings(d,h.key,!!n)}`})}
              <div class="actions">
                <button @click=${()=>this.edit({kind:"button",id:e.id})}>
                  ${f("plus")}Add button</button
                ><button
                  @click=${()=>this.edit({kind:"remove",id:e.id})}
                >
                  Remove light
                </button>
              </div>
              ${n?c`<div class="schedule">
                      <label class="switch"
                        ><input
                          type="checkbox"
                          role="switch"
                          .checked=${e.enabled}
                          ?disabled=${this.busy||!this.config.enabled}
                          @change=${()=>this.toggle(e.id)}
                        />
                        <span
                          >Day periods<small
                            >${r?"15 min fades \xB7 2 min manual recall":(e.enabled?"Paused globally. ":"")+"The light controls its own brightness."}</small
                          ></span
                        ></label
                      >
                      ${r?c`<button @click=${()=>this.edit({kind:"brightness",id:e.id})}>${f("tune")}Brightness</button>`:p}
                    </div>`:p}`:p}
    </article>`}schedule(){let e=this.config.periods;function t(a){let h=e.findLastIndex(N=>j(N)<=a),u=h<0?e.length-1:h,d=e[u],g=e.at(u-1),m=Math.min(1,(a-j(d)+1440)%1440/15),v=(N,Ae)=>Math.round(N+(Ae-N)*m);return{name:d.name,level:v(g.brightness,d.brightness),k:v(g.kelvin,d.kelvin),fade:m<1&&e.length>1}}let s=this.minute,n=t(s),r=[0,...e.flatMap(a=>[j(a),(j(a)+15)%1440]),1440].sort((a,h)=>a-h).map(a=>a+","+(110-t(a%1440).level)).join(" "),l=[Math.floor(s/60),s%60].map(a=>String(a).padStart(2,"0")).join(":");return c`<section class="card panel">
        <label class="switch"
          ><strong class="grow">Enable day periods</strong>
          <input
            type="checkbox"
            role="switch"
            .checked=${this.config.enabled}
            ?disabled=${this.busy}
            @change=${()=>this.toggle()}
        /></label>
        <p>
          ${this.config.enabled?"Switching this off stops active fades at their current level.":"Turning this on applies the current schedule immediately to enabled lights that are on."}
        </p>
      </section>
      <section class="card panel">
        <div class="reading">
          <h2>Schedule preview</h2>
          <output for="scrub"
            >${l} · ${n.name}${n.fade?" fade":""} · ${n.level}% · ${n.k}
            K</output
          >
        </div>
        ${xe`<svg class="plot" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-label="Default brightness over 24 hours">
 <polygon points=${"0,120 "+r+" 1440,120"} fill="#65c7f5" opacity=".22" stroke="none"/>
 <polyline points=${r} fill="none" stroke="#0079b4" stroke-width="3" vector-effect="non-scaling-stroke"/>
 <path d=${"M"+s+" 0v120"} stroke="#aa7100" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`}
        <input
          aria-label="Preview time"
          type="range"
          min="0"
          max="1439"
          id="scrub"
          .value=${String(s)}
          @input=${a=>this.minute=+a.target.value}
        />
        <div class="ticks">
          <span>00:00</span><span>06:00</span><span>12:00</span
          ><span>18:00</span><span>24:00</span>
        </div>
        <p>
          Drag to preview the defaults. Each period starts a 15-minute fade.
          Colour temperature applies to compatible lights.
        </p>
      </section>
      <section class="card">
        <div class="period">
          <span>Period</span><span>Starts</span><span>Brightness</span
          ><span>Colour</span>
        </div>
        ${e.map((a,h)=>c`<div class="period"><b class="wrap">${a.name}</b><span>${a.start}</span><span>${a.brightness}%</span><span>${a.kelvin} K</span><button aria-label=${"Edit "+a.name} @click=${()=>this.edit({kind:"period",index:h})}>${f("pencil-outline")}</button></div>`)}
      </section>
      <details>
        <summary>How manual adjustments work</summary>
        <p>
          Manual brightness stays until turn-off, even across periods. Resume
          schedule to return early. Turn off and back on within two minutes to
          recall that brightness once. A new period or restart clears recall.
        </p>
      </details>`}render(){let e=this.tab==="periods",t=U(this.query),s=this.data?.settings.lights??[],n=s.reduce((l,a)=>l+a.buttons.length,0),r=s.filter(l=>U([this.info(l.id)?.name,this.info(l.id)?.entity,this.info(l.id)?.area,...l.buttons.map(a=>this.controller(a.ieee)?.name+" "+this.controller(a.ieee)?.area+" "+this.controller(a.ieee)?.model+" "+H(a.key))].join(" ")).includes(t));return c`<header>
        <ha-menu-button .hass=${this.hass}></ha-menu-button
        ><span>Light Sources</span>
        <button
          @click=${()=>this.load()}
          ?disabled=${this.busy}
          aria-label="Refresh"
        >
          ${f("refresh")}
        </button>
      </header>
      <main>
        ${!this.editor&&this.error?c`<p role="alert" class="error">${this.error}</p>`:p}
        ${this.data?c`<div class="title">
                  <div class="mark">${f("lightbulb-group-outline")}</div>
                  <div class="grow">
                    <h1>Light Sources</h1>
                    <p>
                      ${s.length} light${s.length===1?"":"s"}
                      · ${n} binding${n===1?"":"s"}
                    </p>
                  </div>
                  <button
                    class="primary"
                    @click=${()=>this.edit(e?{kind:"period"}:{kind:"add"})}
                  >
                    ${f("plus")}${e?"Add period":"Add light"}
                  </button>
                </div>
                <nav>
                  <button
                    class=${this.tab==="lights"?"active":""}
                    @click=${()=>this.tab="lights"}
                  >
                    Lights</button
                  ><button
                    class=${e?"active":""}
                    @click=${()=>this.tab="periods"}
                  >
                    Day periods
                  </button>
                  <button
                    class=${this.tab==="diagnostics"?"active":""}
                    @click=${()=>this.tab="diagnostics"}
                  >
                    Diagnostics
                  </button>
                </nav>
                ${this.tab==="diagnostics"?this.diagnostics():e?this.schedule():c`<div class="search">
                            ${f("magnify")}<input
                              type="search"
                              aria-label="Search lights or buttons"
                              placeholder="Search lights or buttons"
                              .value=${this.query}
                              @input=${l=>this.query=l.target.value}
                            />
                          </div>
                          ${this.data.mqtt?this.data.received?p:c`<p class="note">Waiting for Zigbee2MQTT. Refresh to retry.</p>`:c`<p class="warning">MQTT disconnected</p>`}
                          ${this.config.enabled?p:c`<p class="note">Day periods are off for all lights. <button @click=${()=>this.tab="periods"}>Manage day periods</button></p>`}
                          ${r.length?this.group(r):c`<section class="card panel">
                                  <h2>
                                    ${s.length?"No matching lights":"Choose your first light"}
                                  </h2>
                                  <p>
                                    ${s.length?"Try a different search.":"Add a light, then assign buttons and choose whether it follows day periods."}
                                  </p>
                                </section>`}
                          <p class="info">
                            ${this.data.lights.length} lights and
                            ${this.data.controllers.length} controllers
                            discovered
                          </p>`}`:p}
      </main>
      <dialog
        aria-labelledby="editor-title"
        @cancel=${l=>{l.preventDefault(),this.close()}}
      >
        ${this.modal()}
      </dialog>`}};customElements.define("light-sources-panel",ne);
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
