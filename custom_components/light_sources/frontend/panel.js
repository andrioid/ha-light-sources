var O=globalThis,R=O.ShadowRoot&&(O.ShadyCSS===void 0||O.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,j=Symbol(),se=new WeakMap,E=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==j)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(R&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=se.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&se.set(t,e))}return e}toString(){return this.cssText}},ne=r=>new E(typeof r=="string"?r:r+"",void 0,j),B=(r,...e)=>{let t=r.length===1?r[0]:e.reduce((i,s,n)=>i+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[n+1],r[0]);return new E(t,r,j)},re=(r,e)=>{if(R)r.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),s=O.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=t.cssText,r.appendChild(i)}},q=R?r=>r:r=>r instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return ne(t)})(r):r;var{is:Ae,defineProperty:ke,getOwnPropertyDescriptor:Se,getOwnPropertyNames:Ee,getOwnPropertySymbols:Ce,getPrototypeOf:Pe}=Object,L=globalThis,oe=L.trustedTypes,Me=oe?oe.emptyScript:"",ze=L.reactiveElementPolyfillSupport,C=(r,e)=>r,I={toAttribute(r,e){switch(e){case Boolean:r=r?Me:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,e){let t=r;switch(e){case Boolean:t=r!==null;break;case Number:t=r===null?null:Number(r);break;case Object:case Array:try{t=JSON.parse(r)}catch{t=null}}return t}},le=(r,e)=>!Ae(r,e),ae={attribute:!0,type:String,converter:I,reflect:!1,useDefault:!1,hasChanged:le};Symbol.metadata??=Symbol("metadata"),L.litPropertyMetadata??=new WeakMap;var $=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ae){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(e,i,t);s!==void 0&&ke(this.prototype,e,s)}}static getPropertyDescriptor(e,t,i){let{get:s,set:n}=Se(this.prototype,e)??{get(){return this[t]},set(a){this[t]=a}};return{get:s,set(a){let l=s?.call(this);n?.call(this,a),this.requestUpdate(e,l,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ae}static _$Ei(){if(this.hasOwnProperty(C("elementProperties")))return;let e=Pe(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(C("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(C("properties"))){let t=this.properties,i=[...Ee(t),...Ce(t)];for(let s of i)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,s]of t)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let s=this._$Eu(t,i);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let s of i)t.unshift(q(s))}else e!==void 0&&t.push(q(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return re(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,i);if(s!==void 0&&i.reflect===!0){let n=(i.converter?.toAttribute!==void 0?i.converter:I).toAttribute(t,i.type);this._$Em=e,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(e,t){let i=this.constructor,s=i._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let n=i.getPropertyOptions(s),a=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:I;this._$Em=s;let l=a.fromAttribute(t,n.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(e,t,i,s=!1,n){if(e!==void 0){let a=this.constructor;if(s===!1&&(n=this[e]),i??=a.getPropertyOptions(e),!((i.hasChanged??le)(n,t)||i.useDefault&&i.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:s,wrapped:n},a){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),n!==!0||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,n]of i){let{wrapped:a}=n,l=this[s];a!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,n,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};$.elementStyles=[],$.shadowRootOptions={mode:"open"},$[C("elementProperties")]=new Map,$[C("finalized")]=new Map,ze?.({ReactiveElement:$}),(L.reactiveElementVersions??=[]).push("2.1.2");var Z=globalThis,de=r=>r,N=Z.trustedTypes,he=N?N.createPolicy("lit-html",{createHTML:r=>r}):void 0,be="$lit$",v=`lit$${Math.random().toFixed(9).slice(2)}$`,me="?"+v,Ue=`<${me}>`,_=document,M=()=>_.createComment(""),z=r=>r===null||typeof r!="object"&&typeof r!="function",G=Array.isArray,Te=r=>G(r)||typeof r?.[Symbol.iterator]=="function",W=`[ 	
\f\r]`,P=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ce=/-->/g,pe=/>/g,y=RegExp(`>|${W}(?:([^\\s"'>=/]+)(${W}*=${W}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ue=/'/g,ge=/"/g,$e=/^(?:script|style|textarea|title)$/i,X=r=>(e,...t)=>({_$litType$:r,strings:e,values:t}),p=X(1),ve=X(2),Be=X(3),A=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),fe=new WeakMap,w=_.createTreeWalker(_,129);function xe(r,e){if(!G(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return he!==void 0?he.createHTML(e):e}var He=(r,e)=>{let t=r.length-1,i=[],s,n=e===2?"<svg>":e===3?"<math>":"",a=P;for(let l=0;l<t;l++){let o=r[l],d,h,c=-1,f=0;for(;f<o.length&&(a.lastIndex=f,h=a.exec(o),h!==null);)f=a.lastIndex,a===P?h[1]==="!--"?a=ce:h[1]!==void 0?a=pe:h[2]!==void 0?($e.test(h[2])&&(s=RegExp("</"+h[2],"g")),a=y):h[3]!==void 0&&(a=y):a===y?h[0]===">"?(a=s??P,c=-1):h[1]===void 0?c=-2:(c=a.lastIndex-h[2].length,d=h[1],a=h[3]===void 0?y:h[3]==='"'?ge:ue):a===ge||a===ue?a=y:a===ce||a===pe?a=P:(a=y,s=void 0);let g=a===y&&r[l+1].startsWith("/>")?" ":"";n+=a===P?o+Ue:c>=0?(i.push(d),o.slice(0,c)+be+o.slice(c)+v+g):o+v+(c===-2?l:g)}return[xe(r,n+(r[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},U=class r{constructor({strings:e,_$litType$:t},i){let s;this.parts=[];let n=0,a=0,l=e.length-1,o=this.parts,[d,h]=He(e,t);if(this.el=r.createElement(d,i),w.currentNode=this.el.content,t===2||t===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(s=w.nextNode())!==null&&o.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let c of s.getAttributeNames())if(c.endsWith(be)){let f=h[a++],g=s.getAttribute(c).split(v),m=/([.?@])?(.*)/.exec(f);o.push({type:1,index:n,name:m[2],strings:g,ctor:m[1]==="."?V:m[1]==="?"?F:m[1]==="@"?J:S}),s.removeAttribute(c)}else c.startsWith(v)&&(o.push({type:6,index:n}),s.removeAttribute(c));if($e.test(s.tagName)){let c=s.textContent.split(v),f=c.length-1;if(f>0){s.textContent=N?N.emptyScript:"";for(let g=0;g<f;g++)s.append(c[g],M()),w.nextNode(),o.push({type:2,index:++n});s.append(c[f],M())}}}else if(s.nodeType===8)if(s.data===me)o.push({type:2,index:n});else{let c=-1;for(;(c=s.data.indexOf(v,c+1))!==-1;)o.push({type:7,index:n}),c+=v.length-1}n++}}static createElement(e,t){let i=_.createElement("template");return i.innerHTML=e,i}};function k(r,e,t=r,i){if(e===A)return e;let s=i!==void 0?t._$Co?.[i]:t._$Cl,n=z(e)?void 0:e._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(r),s._$AT(r,t,i)),i!==void 0?(t._$Co??=[])[i]=s:t._$Cl=s),s!==void 0&&(e=k(r,s._$AS(r,e.values),s,i)),e}var K=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,s=(e?.creationScope??_).importNode(t,!0);w.currentNode=s;let n=w.nextNode(),a=0,l=0,o=i[0];for(;o!==void 0;){if(a===o.index){let d;o.type===2?d=new T(n,n.nextSibling,this,e):o.type===1?d=new o.ctor(n,o.name,o.strings,this,e):o.type===6&&(d=new Q(n,this,e)),this._$AV.push(d),o=i[++l]}a!==o?.index&&(n=w.nextNode(),a++)}return w.currentNode=_,s}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},T=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,s){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=k(this,e,t),z(e)?e===u||e==null||e===""?(this._$AH!==u&&this._$AR(),this._$AH=u):e!==this._$AH&&e!==A&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Te(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==u&&z(this._$AH)?this._$AA.nextSibling.data=e:this.T(_.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,s=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=U.createElement(xe(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(t);else{let n=new K(s,this),a=n.u(this.options);n.p(t),this.T(a),this._$AH=n}}_$AC(e){let t=fe.get(e.strings);return t===void 0&&fe.set(e.strings,t=new U(e)),t}k(e){G(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,s=0;for(let n of e)s===t.length?t.push(i=new r(this.O(M()),this.O(M()),this,this.options)):i=t[s],i._$AI(n),s++;s<t.length&&(this._$AR(i&&i._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=de(e).nextSibling;de(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},S=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,s,n){this.type=1,this._$AH=u,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=n,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=u}_$AI(e,t=this,i,s){let n=this.strings,a=!1;if(n===void 0)e=k(this,e,t,0),a=!z(e)||e!==this._$AH&&e!==A,a&&(this._$AH=e);else{let l=e,o,d;for(e=n[0],o=0;o<n.length-1;o++)d=k(this,l[i+o],t,o),d===A&&(d=this._$AH[o]),a||=!z(d)||d!==this._$AH[o],d===u?e=u:e!==u&&(e+=(d??"")+n[o+1]),this._$AH[o]=d}a&&!s&&this.j(e)}j(e){e===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},V=class extends S{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===u?void 0:e}},F=class extends S{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==u)}},J=class extends S{constructor(e,t,i,s,n){super(e,t,i,s,n),this.type=5}_$AI(e,t=this){if((e=k(this,e,t,0)??u)===A)return;let i=this._$AH,s=e===u&&i!==u||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,n=e!==u&&(i===u||s);s&&this.element.removeEventListener(this.name,this,i),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Q=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){k(this,e)}};var Oe=Z.litHtmlPolyfillSupport;Oe?.(U,T),(Z.litHtmlVersions??=[]).push("3.3.3");var ye=(r,e,t)=>{let i=t?.renderBefore??e,s=i._$litPart$;if(s===void 0){let n=t?.renderBefore??null;i._$litPart$=s=new T(e.insertBefore(M(),n),n,void 0,t??{})}return s._$AI(r),s};var Y=globalThis,x=class extends ${constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=ye(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return A}};x._$litElement$=!0,x.finalized=!0,Y.litElementHydrateSupport?.({LitElement:x});var Re=Y.litElementPolyfillSupport;Re?.({LitElement:x});(Y.litElementVersions??=[]).push("4.2.2");var we=B`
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
`;var te=r=>r.charAt(0).toUpperCase()+r.slice(1),ee=r=>r==="pair"?"Up + Down":Number(r)?"Key "+r:te(r),D=r=>Number(r.start.slice(0,2))*60+Number(r.start.slice(3)),b=r=>p`<ha-icon .icon=${"mdi:"+r}></ha-icon>`,ie=class extends x{constructor(){super(...arguments);this.error="";this.query="";this.tab="lights";this.expanded="";this.device="";this.newLight="";this.busy=!1;this.minute=1325}static{this.styles=we}static{this.properties={hass:{attribute:!1},data:{state:!0},error:{state:!0},query:{state:!0},tab:{state:!0},expanded:{state:!0},editor:{state:!0},device:{state:!0},newLight:{state:!0},busy:{state:!0},minute:{state:!0}}}get config(){return this.data.settings}get dialog(){return this.renderRoot.querySelector("dialog")}get available(){return this.data.lights.filter(t=>t.available&&!this.config.lights.some(i=>i.id===t.id)).sort((t,i)=>t.name.localeCompare(i.name))}info(t){return this.data.lights.find(i=>i.id===t)}controller(t){return this.data.controllers.find(i=>i.ieee===t)}firstUpdated(){this.load()}async load(t){if(!this.busy){this.busy=!0,this.error="";try{this.data=await this.hass.callWS(t?{type:"light_sources/save",settings:t,revision:this.data.revision}:{type:"light_sources/inventory"}),this.editor&&this.close()}catch(i){this.error=i.message||"Unable to reach Light Sources. Refresh to retry."}finally{this.busy=!1,this.requestUpdate()}}}async edit(t){this.error="",this.device=t.kind==="button"&&t.index!==void 0?this.config.lights.find(i=>i.id===t.id).buttons[t.index].ieee:this.data?.controllers[0]?.ieee??"",t.kind==="add"&&(this.newLight=this.available[0]?.id??""),this.editor=t,await this.updateComplete,this.dialog.showModal()}close(){this.dialog.close(),this.editor=void 0,this.error=""}toggle(t){let i=structuredClone(this.config);if(t){let s=i.lights.find(n=>n.id===t);s.enabled=!s.enabled}else i.enabled=!i.enabled;this.load(i)}submit(t,i=!1){t.preventDefault();let s=new FormData(t.currentTarget),n=o=>String(s.get(o)??""),a=this.editor,l=structuredClone(this.config);if(a.kind==="add"){let o=n("light");if(!o)return;l.lights.push({id:o,buttons:[],enabled:this.info(o).dim&&s.has("enabled"),overrides:{}}),this.expanded=o,this.query=""}else if(a.kind==="period"){let o=a.index??l.periods.length,d=l.periods[o],h={name:n("name").trim(),start:n("start"),brightness:+n("brightness"),kelvin:+n("kelvin")};if(i?l.periods.splice(o,1):l.periods[o]=h,d)for(let c of l.lights){let f=Object.entries(c.overrides);c.overrides=Object.fromEntries(f.filter(([g])=>!i||g!==d.name).map(([g,m])=>[g===d.name?h.name:g,m]))}}else{let o=l.lights.find(d=>d.id===a.id);if(a.kind==="remove"&&l.lights.splice(l.lights.indexOf(o),1),a.kind==="brightness"&&(o.overrides=Object.fromEntries(l.periods.flatMap((d,h)=>n(String(h))?[[d.name,+n(String(h))]]:[]))),a.kind==="button")if(i)o.buttons.splice(a.index,1);else{let d=this.controller(this.device);if(!d||!n("key"))return;o.buttons[a.index??o.buttons.length]={device_id:d.device_id,ieee:d.ieee,key:n("key"),behavior:n("behavior")||"toggle"}}}this.load(l)}owner(t,i,s){return this.config.lights.find(n=>n.buttons.some(a=>a!==s&&a.ieee===t&&a.key===i))}buttonForm(t,i){let s=this.data.controllers,n=this.controller(this.device),a=n?.keys.includes("pair"),l=n?.keys.includes("1"),o=n?.keys.find(h=>!this.owner(n.ieee,h,i)),d=i&&i.ieee===n?.ieee?i.key:o;return p`<label
        >Controller<select
          required
          @change=${h=>this.device=h.target.value}
        >
          ${n?u:p`<option value="">Select a controller</option>`}
          ${s.map(h=>p`<option value=${h.ieee} .selected=${h===n}>${h.name} · ${h.model}</option>`)}
        </select></label
      >
      ${n?p` <fieldset>
                <legend>${a||l?"Key":"Gesture"}</legend>
                ${n.keys.map(h=>{let c=this.owner(n.ieee,h,i);return p`<label class="choice"
                    ><input
                      type="radio"
                      name="key"
                      value=${h}
                      required
                      ?disabled=${!!c}
                      .checked=${d===h}
                    /><span class="grow">${ee(h)}</span
                    ><small
                      >${c?"Assigned to "+(this.info(c.id)?.name??c.id):"Available"}</small
                    ></label
                  >`})}
              </fieldset>
              ${a?u:p`<label
                      >Press behaviour<select name="behavior">
                        ${["toggle","on","off"].map(h=>p`<option .selected=${i?.behavior===h} value=${h}>${te(h)}</option>`)}
                      </select></label
                    >`}
              <p class="note">
                ${a?"Up turns on and Down turns off. Arrows stay free.":l?"Double and triple presses stay free.":"Each gesture can control a different light. Long is a press."}
                ${this.info(t.id)?.dim&&(a||l)?(a?"Hold Up to brighten or Down to dim.":"Hold to alternate dimming direction.")+" From off, hold to brighten from minimum. Release to stop. Full range in 8 seconds.":""}
              </p>`:p`<p>
              Controller unavailable. Check MQTT discovery and refresh.
            </p>`}`}modal(){let t=this.editor;if(!t)return u;let i="",s=u,n=!1,a=!1;if(t.kind==="add")i="Add light",a=!this.available.length,s=a?p`<p>No other available lights. Refresh after discovery.</p>`:p`<label
              >Light<select
                name="light"
                @change=${l=>this.newLight=l.target.value}
              >
                ${this.available.map(l=>p`<option value=${l.id}>${l.name} · ${l.entity}</option>`)}
              </select></label
            >${this.info(this.newLight)?.dim?p`<label class="switch"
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
                  >`:u}`;else if(t.kind==="period"){let l=t.index===void 0?void 0:this.config.periods[t.index];i=l?"Edit period":"Add period",n=!!l&&this.config.periods.length>1,s=p`<p>Home Assistant local time · 15-minute fade</p>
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
        /></label>`}else{let l=this.config.lights.find(d=>d.id===t.id),o=this.info(t.id)?.name??t.id;if(t.kind==="remove")i="Remove "+o+"?",s=p`<p>
          Remove its bindings and settings from Light Sources. The light stays
          in Home Assistant.
        </p>`;else if(t.kind==="brightness")i="Brightness",s=p`<p>${o} · Leave blank to use the period default.</p>
          ${this.config.periods.map((d,h)=>p`<label>${d.name} · ${d.start} (%)<input type="number" name=${h} min="1" max="100" placeholder=${"Default \xB7 "+d.brightness+"%"} .value=${String(Object.hasOwn(l.overrides,d.name)?l.overrides[d.name]:"")} /></label>`)}`;else{let d=t.index===void 0?void 0:l.buttons[t.index];i=d?"Edit button":"Add button",n=!!d;let h=this.controller(this.device);a=!h||h.keys.every(c=>this.owner(this.device,c,d)),s=p`<p>${o}</p>
          ${this.buttonForm(l,d)}`}}return p`<form
      @submit=${l=>this.submit(l,l.submitter?.id==="delete")}
    >
      <h2 id="editor-title">${i}</h2>
      ${s}
      <div role="alert" class="error">${this.error}</div>
      <footer>
        <button type="button" @click=${this.close}>Cancel</button
        ><button class="primary" ?disabled=${a||this.busy}>
          ${t.kind==="remove"?"Remove":"Save"}
        </button>
        ${n?p`<button class="danger" id="delete" formnovalidate ?disabled=${this.busy}>Remove</button>`:u}
      </footer>
    </form>`}card(t){let i=this.info(t.id),s=this.expanded===t.id,n=i?.dim,a=t.enabled&&this.config.enabled,l=i?.available?n?(i.color?"Colour temperature":"Dimmable")+" \xB7 "+(t.enabled?a?Object.keys(t.overrides).length?"Custom brightness":"Day periods on":"Day periods paused":"Day periods off"):"On/off only":"Unavailable";return p`<article class=${s?"card open":"card"}>
      <button
        class="row heading"
        aria-expanded=${String(s)}
        @click=${()=>this.expanded=s?"":t.id}
      >
        <span class=${"icon "+(n?i?.color?"color":"":"plug")}
          >${b(n?"lightbulb-outline":"power-plug-outline")}</span
        >
        <span class="grow">${i?.name??t.id}<small>${l}</small></span>
        <span class="count"
          ><strong>${t.buttons.length}</strong>
          binding${t.buttons.length===1?"":"s"}</span
        >${b(s?"chevron-up":"chevron-down")}
      </button>
      ${s?p` ${t.buttons.length?p`<div class="columns"><span>Controller</span><span>Key / gesture</span><span>Press</span><span>Hold</span></div>`:p`<p class="row">No buttons assigned yet.</p>`}
              ${t.buttons.map((o,d)=>{let h=this.controller(o.ieee),c=o.key==="pair";return p`<button
                  class="binding"
                  @click=${()=>this.edit({kind:"button",id:t.id,index:d})}
                >
                  <b
                    >${h?.name??"Unavailable controller"}<small
                      >${h?.model??o.ieee}</small
                    ></b
                  ><span>${ee(o.key)}</span
                  ><span>${c?"On / Off":te(o.behavior)}</span
                  ><span
                    >${n?c?"Brighten / Dim":Number(o.key)?"Alternate":"\u2014":"\u2014"}</span
                  >${b("pencil-outline")}
                </button>`})}
              <div class="actions">
                <button @click=${()=>this.edit({kind:"button",id:t.id})}>
                  ${b("plus")}Add button</button
                ><button
                  @click=${()=>this.edit({kind:"remove",id:t.id})}
                >
                  Remove light
                </button>
              </div>
              ${n?p`<div class="schedule">
                      <label class="switch"
                        ><input
                          type="checkbox"
                          role="switch"
                          .checked=${t.enabled}
                          ?disabled=${this.busy||!this.config.enabled}
                          @change=${()=>this.toggle(t.id)}
                        />
                        <span
                          >Day periods<small
                            >${a?"15 min fades \xB7 2 min manual recall":(t.enabled?"Paused globally. ":"")+"The light controls its own brightness."}</small
                          ></span
                        ></label
                      >
                      ${a?p`<button @click=${()=>this.edit({kind:"brightness",id:t.id})}>${b("tune")}Brightness</button>`:u}
                    </div>`:u}`:u}
    </article>`}schedule(){let t=this.config.periods;function i(o){let d=t.findLastIndex(H=>D(H)<=o),h=d<0?t.length-1:d,c=t[h],f=t.at(h-1),g=Math.min(1,(o-D(c)+1440)%1440/15),m=(H,_e)=>Math.round(H+(_e-H)*g);return{name:c.name,level:m(f.brightness,c.brightness),k:m(f.kelvin,c.kelvin),fade:g<1&&t.length>1}}let s=this.minute,n=i(s),a=[0,...t.flatMap(o=>[D(o),(D(o)+15)%1440]),1440].sort((o,d)=>o-d).map(o=>o+","+(110-i(o%1440).level)).join(" "),l=[Math.floor(s/60),s%60].map(o=>String(o).padStart(2,"0")).join(":");return p`<section class="card panel">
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
        ${ve`<svg class="plot" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-label="Default brightness over 24 hours">
 <polygon points=${"0,120 "+a+" 1440,120"} fill="#65c7f5" opacity=".22" stroke="none"/>
 <polyline points=${a} fill="none" stroke="#0079b4" stroke-width="3" vector-effect="non-scaling-stroke"/>
 <path d=${"M"+s+" 0v120"} stroke="#aa7100" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`}
        <input
          aria-label="Preview time"
          type="range"
          min="0"
          max="1439"
          id="scrub"
          .value=${String(s)}
          @input=${o=>this.minute=+o.target.value}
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
        ${t.map((o,d)=>p`<div class="period"><b class="wrap">${o.name}</b><span>${o.start}</span><span>${o.brightness}%</span><span>${o.kelvin} K</span><button aria-label=${"Edit "+o.name} @click=${()=>this.edit({kind:"period",index:d})}>${b("pencil-outline")}</button></div>`)}
      </section>
      <details>
        <summary>How manual adjustments work</summary>
        <p>
          A manual change stops the fade. Turn off and back on within two
          minutes to recall that brightness once. A new period or restart clears
          recall.
        </p>
      </details>`}render(){let t=this.tab==="periods",i=this.query.toLowerCase().trim(),s=this.data?.settings.lights??[],n=s.reduce((l,o)=>l+o.buttons.length,0),a=s.filter(l=>[this.info(l.id)?.name,this.info(l.id)?.entity,...l.buttons.map(o=>this.controller(o.ieee)?.name+" "+this.controller(o.ieee)?.model+" "+ee(o.key))].join(" ").toLowerCase().includes(i));return p`<header>
        <ha-menu-button .hass=${this.hass}></ha-menu-button
        ><span>Light Sources</span>
        <button
          @click=${()=>this.load()}
          ?disabled=${this.busy}
          aria-label="Refresh"
        >
          ${b("refresh")}
        </button>
      </header>
      <main>
        ${!this.editor&&this.error?p`<p role="alert" class="error">${this.error}</p>`:u}
        ${this.data?p`<div class="title">
                  <div class="mark">${b("lightbulb-group-outline")}</div>
                  <div class="grow">
                    <h1>Light Sources</h1>
                    <p>
                      ${s.length} light${s.length===1?"":"s"}
                      · ${n} binding${n===1?"":"s"}
                    </p>
                  </div>
                  <button
                    class="primary"
                    @click=${()=>this.edit(t?{kind:"period"}:{kind:"add"})}
                  >
                    ${b("plus")}${t?"Add period":"Add light"}
                  </button>
                </div>
                <nav>
                  <button
                    class=${t?"":"active"}
                    @click=${()=>this.tab="lights"}
                  >
                    Lights</button
                  ><button
                    class=${t?"active":""}
                    @click=${()=>this.tab="periods"}
                  >
                    Day periods
                  </button>
                </nav>
                ${t?this.schedule():p`<div class="search">
                          ${b("magnify")}<input
                            type="search"
                            aria-label="Search lights or buttons"
                            placeholder="Search lights or buttons"
                            .value=${this.query}
                            @input=${l=>this.query=l.target.value}
                          />
                        </div>
                        ${this.data.received?u:p`<p class="note">Waiting for Zigbee2MQTT. Refresh to retry.</p>`}
                        ${this.config.enabled?u:p`<p class="note">Day periods are off for all lights. <button @click=${()=>this.tab="periods"}>Manage day periods</button></p>`}
                        ${a.length?a.map(l=>this.card(l)):p`<section class="card panel">
                                <h2>
                                  ${s.length?"No matching lights":"Choose your first light"}
                                </h2>
                                <p>
                                  ${s.length?"Try a different search.":"Add a light, then assign buttons and choose whether it follows day periods."}
                                </p>
                              </section>`}
                        <p class="info">
                          ${this.data.lights.length} lights and
                          ${this.data.controllers.length} controllers discovered
                        </p>`}`:u}
      </main>
      <dialog
        aria-labelledby="editor-title"
        @cancel=${()=>{this.editor=void 0,this.error=""}}
      >
        ${this.modal()}
      </dialog>`}};customElements.define("light-sources-panel",ie);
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
