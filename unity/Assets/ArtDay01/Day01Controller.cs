using UnityEngine;
using System;
using System.Collections.Generic;
using System.Collections;

public class Day01Controller : MonoBehaviour {
 public Camera[] cameras; public Transform player; public CharacterController controller;
 public bool whitebox; public bool bridge01Built,windAwake,bellAwake,finished; public string route="";
 Camera current; List<Vector2> stroke=new List<Vector2>(); GUIStyle label,title; Font font;
 Dictionary<Renderer,Color> saved=new Dictionary<Renderer,Color>();
 bool autoCamera=true,moving,brushMode; float vertical; Vector3 lionOrigin;
 Transform[] legacyWind=new Transform[0];bool day02;
 string message="Follow the broken road. Hold RMB and drag LMB between red nodes.";
 Vector3 P(float x,float z){return new Vector3(x,.15f,z);}
 Day3Session session;
 bool stopped, waitingAtFork;
 public bool Stopped => stopped || waitingAtFork;
 void Start(){
  Initialize();
  if((GameObject.Find("ART_V5") || GameObject.Find("ART_V6")) && Array.IndexOf(Environment.GetCommandLineArgs(),"-artAcceptance") < 0) {
   session=gameObject.AddComponent<Day3Session>();
   session.Begin(this);
  }
 }
 public bool LionMoving { get { return moving; } }
 public bool BrushMode => brushMode;
 public bool StrokeActive => stroke.Count > 0;
 public bool SessionLocked => session != null && session.Locked;
 public int ActiveCameraIndex { get { return Array.IndexOf(cameras,current); } }
 public void InspectCamera(int index){autoCamera=false;SetCamera(index);}
 public void Initialize(){if(cameras==null||cameras.Length==0)return;SetCamera(0);lionOrigin=GameObject.Find("LION03").transform.position;day02=FindFirstObjectByType<Day02ArtDriver>()!=null;var blades=new List<Transform>();foreach(var t in FindObjectsByType<Transform>(FindObjectsSortMode.None))if(t.name.StartsWith("WIND01_Blade"))blades.Add(t);legacyWind=blades.ToArray();}
 void SetCamera(int n){for(int i=0;i<cameras.Length;i++)cameras[i].enabled=i==n;current=cameras[n];}
 public void BuildBridge(string id){
  if(id=="P01_BRIDGE"){if(!bridge01Built) session?.Cue("build");session?.Progress("桥已连通。");bridge01Built=true;GameObject.Find("BRIDGES").transform.Find(id).gameObject.SetActive(true);message="The road is ready. Walk across.";return;}
  if(finished || moving){message="Wait until the lion returns, or press R.";return;}
  route=id.Substring("P03_BRIDGE_".Length);foreach(Transform child in GameObject.Find("BRIDGES").transform)if(child.name.StartsWith("P03"))child.gameObject.SetActive(child.name==id);
  session?.Cue("build");session?.Progress("支路已连接。");if(waitingAtFork){waitingAtFork=false;StartCoroutine(MoveLion());}
 }
 public void Wake(string id){
  bool wasOpen=windAwake&&bellAwake;
  if(id=="WIND01"){if(!windAwake)session?.Cue("windwheel");windAwake=true;message="Wind wheel awake. Watch the flag and its symbol.";}
  if(id=="BELL01"){session?.Cue("bell");bellAwake=true;message="Small bell awake. Remember its symbol.";}
  if(windAwake&&bellAwake){if(!wasOpen)session?.Cue("gate");GameObject.Find("GATE02_Door").GetComponent<Collider>().enabled=false;GameObject.Find("GATE02_Door").transform.localScale=new Vector3(.08f,2.9f,.18f);}
  if(id=="LION03"&&!moving&&!finished&&!waitingAtFork){
   session?.Cue("wake");
   if(route==""){StartCoroutine(WaitForBridge());return;}
   StartCoroutine(MoveLion());
  }
 }
 IEnumerator WaitForBridge(){
  moving=true;
  var lion=GameObject.Find("LION03").transform;
  var target=new Vector3(0,lionOrigin.y,39);
  while(Vector3.Distance(lion.position,target)>.03f){
   lion.position=Vector3.MoveTowards(lion.position,target,3*Time.deltaTime);
   yield return null;
  }
  moving=false;waitingAtFork=true;session?.Progress("路还没连上。");
 }
 IEnumerator MoveLion(){moving=true;var lion=GameObject.Find("LION03").transform;float x=route=="wind"?-8:route=="stop"?8:0;var points=new[]{new Vector3(x,lionOrigin.y,40.5f),new Vector3(x,lionOrigin.y,route=="ring"?52:46.4f)};
  foreach(var target in points)while(Vector3.Distance(lion.position,target)>.03f){lion.position=Vector3.MoveTowards(lion.position,target,3*Time.deltaTime);yield return null;}
  if(route=="ring"){finished=true;session?.Cue("morning");session?.Cue("gate");session?.Progress("门已打开，走进钟楼。");GameObject.Find("GATE03_Door").SetActive(false);message="The morning bell rings. Day 01 blockout complete.";moving=false;yield break;}
  if(route=="stop"){
   stopped=true;session?.Progress("石狮停在石台上。回到中央起点附近，按 E 召回。");
   while(stopped)yield return null;
  }
  message=route=="wind"?"Wind responds. The bell gate is still closed.":"Stop means stop. Returning to the centre.";yield return new WaitForSeconds(1.2f);
  foreach(var target in new[]{new Vector3(x,lionOrigin.y,40.5f),lionOrigin})while(Vector3.Distance(lion.position,target)>.03f){lion.position=Vector3.MoveTowards(lion.position,target,4*Time.deltaTime);yield return null;}
  moving=false;
 }
 void Update(){if(current==null||player==null)return;
  if(session!=null){
   if(brushMode && !session.Locked && Input.GetKeyDown(KeyCode.Escape)){brushMode=false;stroke.Clear();return;}
   if(session.HandleInput()){stroke.Clear();brushMode=false;return;}
   if(stopped && Input.GetKeyDown(KeyCode.E) && Vector2.Distance(new Vector2(player.position.x,player.position.z),new Vector2(0,36.5f))<4)stopped=false;
  }
  if(Input.GetKeyDown(KeyCode.F1)){autoCamera=false;SetCamera(0);}if(Input.GetKeyDown(KeyCode.F2)){autoCamera=false;SetCamera(1);}if(Input.GetKeyDown(KeyCode.F3)){autoCamera=false;SetCamera(2);}if(Input.GetKeyDown(KeyCode.F4)){autoCamera=false;SetCamera(3);}if(Input.GetKeyDown(KeyCode.F5))autoCamera=true;
  if(autoCamera)SetCamera(player.position.z<14?0:player.position.z<32?1:2);
  if(Input.GetKeyDown(KeyCode.B))ToggleWhitebox();if(Input.GetKeyDown(KeyCode.R))ResetLocal();if(Input.GetKeyDown(KeyCode.P))brushMode=!brushMode;
  bool brushing=brushMode;
  if(!brushing){
   Vector3 f=Vector3.ProjectOnPlane(current.transform.forward,Vector3.up).normalized,r=Vector3.ProjectOnPlane(current.transform.right,Vector3.up).normalized;
   Vector3 v=f*(Input.GetKey(KeyCode.W)?1:Input.GetKey(KeyCode.S)?-1:0)+r*(Input.GetKey(KeyCode.D)?1:Input.GetKey(KeyCode.A)?-1:0);v=Vector3.ClampMagnitude(v,1)*3.5f;
   vertical=controller.isGrounded?-1:vertical-20*Time.deltaTime;controller.Move((v+Vector3.up*vertical)*Time.deltaTime);
   if(player.position.y < -3){controller.enabled=false;player.position=new Vector3(0,1,player.position.z<14?0:player.position.z<32?16:34);controller.enabled=true;vertical=0;}
  }
  if(brushing&&Input.GetMouseButtonDown(0)&&Input.mousePosition.y<UnityEngine.Screen.height-150&&Input.mousePosition.y>82){session?.Cue("draw");stroke.Clear();stroke.Add(Input.mousePosition);}
  if(brushing&&Input.GetMouseButton(0)&&stroke.Count>0){Vector2 q=Input.mousePosition;if(Vector2.Distance(q,stroke[stroke.Count-1])>3)stroke.Add(q);}
  if(Input.GetMouseButtonUp(0)&&stroke.Count>1){SubmitStroke();stroke.Clear();}
  if(!brushing)stroke.Clear();
  if(windAwake&&!day02)foreach(var o in legacyWind)if(o)o.RotateAround(new Vector3(-6,2.8f,22),Vector3.forward,60*Time.deltaTime);
 }
 Vector2 Screen(Vector3 p){return current.WorldToScreenPoint(p);}
 bool Near(Vector2 a,Vector3 p){return Vector2.Distance(a,Screen(p))<Mathf.Max(22,ScreenHeight*.045f);}
 float ScreenHeight{get{return UnityEngine.Screen.height;}}
 void SubmitStroke(){Vector2 a=stroke[0],b=stroke[stroke.Count-1];float z=player.position.z;
  bool forwardBridge=Near(a,P(0,3.85f))&&Near(b,P(0,7.15f));
  bool reverseBridge=Near(b,P(0,3.85f))&&Near(a,P(0,7.15f));
  if(z<14&&(forwardBridge||reverseBridge)){BuildBridge("P01_BRIDGE");return;}
  if(z>=32)foreach(var entry in new[]{"wind","ring","stop"}){float x=entry=="wind"?-8:entry=="stop"?8:0;if((Near(a,P(x,41.6f))&&Near(b,P(x,44.4f)))||(Near(b,P(x,41.6f))&&Near(a,P(x,44.4f)))){BuildBridge("P03_BRIDGE_"+entry);return;}}
  if(z>=14&&z<32){if(Contains(Screen(new Vector3(-6,2.8f,22)))){Wake("WIND01");return;}if(Contains(Screen(new Vector3(6,2.1f,23)))){Wake("BELL01");return;}}
  if(z>=32&&Contains(Screen(new Vector3(0,1,36.5f)))){Wake("LION03");return;}message="Try connecting two red nodes, or close a loop around an object.";
 }
 bool Contains(Vector2 p){if(stroke.Count<8)return false;Vector2 min=stroke[0],max=min;foreach(var q in stroke){min=Vector2.Min(min,q);max=Vector2.Max(max,q);}if(Vector2.Distance(stroke[0],stroke[stroke.Count-1])>(max-min).magnitude*.4f)return false;if((max-min).magnitude<18)return false;bool inside=false;for(int i=0,j=stroke.Count-1;i<stroke.Count;j=i++)if(((stroke[i].y>p.y)!=(stroke[j].y>p.y))&&(p.x<(stroke[j].x-stroke[i].x)*(p.y-stroke[i].y)/(stroke[j].y-stroke[i].y)+stroke[i].x))inside=!inside;return inside;}
 public void ResetLocal(){if(finished){session?.Progress("钟楼已经醒来。");return;}stroke.Clear();brushMode=false;waitingAtFork=stopped=false;StopAllCoroutines();moving=false;GameObject.Find("LION03").transform.position=lionOrigin;if(player.position.z>=32&&!finished){controller.enabled=false;player.position=new Vector3(0,1,34);controller.enabled=true;vertical=0;route="";foreach(Transform child in GameObject.Find("BRIDGES").transform)if(child.name.StartsWith("P03"))child.gameObject.SetActive(false);}else if(player.position.z<14){bridge01Built=false;GameObject.Find("BRIDGES").transform.Find("P01_BRIDGE").gameObject.SetActive(false);controller.enabled=false;player.position=new Vector3(0,1,0);controller.enabled=true;}message="Local reset. Observation objects remain available.";}
 public void ToggleWhitebox(){whitebox=!whitebox;foreach(var r in FindObjectsByType<Renderer>(FindObjectsSortMode.None)){if(r is LineRenderer)continue;if(!saved.ContainsKey(r))saved[r]=r.material.color;r.material.color=whitebox?(r.name.Contains("Floor")?new Color(.9f,.91f,.92f):new Color(.72f,.75f,.79f)):saved[r];}}
 void Panel(Rect rect){Color old=GUI.color;GUI.color=new Color(1,.96f,.86f,.96f);GUI.DrawTexture(rect,Texture2D.whiteTexture);GUI.color=old;}
 void OnGUI(){if(session!=null && session.Locked)return;if(label==null){font=Font.CreateDynamicFontFromOSFont(new[]{"Microsoft YaHei","Arial"},18);label=new GUIStyle(GUI.skin.label){font=font,fontSize=16,wordWrap=true};label.normal.textColor=new Color(.12f,.18f,.22f);title=new GUIStyle(label){fontSize=24,fontStyle=FontStyle.Bold};}
  Panel(new Rect(18,18,620,130));GUI.Label(new Rect(34,28,590,32),day02?"神笔绘燕京 · 无声之晨":"神笔绘燕京  /  DAY 01 ART BLOCKOUT",title);GUI.Label(new Rect(34,67,590,48),"WASD 移动  |  P 落笔模式  |  左键拖画  |  R 重置\nTab 手札  |  H 提示  |  Esc 暂停",label);if(GUI.Button(new Rect(34,115,130,26),brushMode?"退出落笔 P":"进入落笔 P"))brushMode=!brushMode;
  string goal=ActiveCameraIndex==1?"目标：画圈唤醒风轮 "+(windAwake?"✓":"○")+" 和铜钟 "+(bellAwake?"✓":"○")+"，两者完成后出口门开启。\n观察小石兽在符号前停下，再去钟庭。":ActiveCameraIndex==2?"目标：识别钟声对应的符号，为那条支路搭桥，再画圈唤醒石狮。":"目标：连接两枚红色墨点，补上断桥。";
  if(finished)goal="晨钟响起，钟楼已醒。你补上了燕京的第一声清晨。";else if(ActiveCameraIndex==0&&bridge01Built)goal="桥已经连通，沿路进入听风院。";
  if(session!=null && !string.IsNullOrEmpty(session.Notice))goal=session.Notice;
  Panel(new Rect(18,UnityEngine.Screen.height-82,Mathf.Min(900,UnityEngine.Screen.width-36),64));GUI.Label(new Rect(32,UnityEngine.Screen.height-76,Mathf.Min(870,UnityEngine.Screen.width-60),60),goal,label);
  if(stroke.Count>1){Color old=GUI.color;GUI.color=new Color(.15f,.2f,.25f);for(int i=1;i<stroke.Count;i++){Vector2 a=new Vector2(stroke[i-1].x,UnityEngine.Screen.height-stroke[i-1].y),b=new Vector2(stroke[i].x,UnityEngine.Screen.height-stroke[i].y);Vector2 d=b-a;var matrix=GUI.matrix;GUIUtility.RotateAroundPivot(Mathf.Atan2(d.y,d.x)*Mathf.Rad2Deg,a);GUI.DrawTexture(new Rect(a.x,a.y,d.magnitude,3),Texture2D.whiteTexture);GUI.matrix=matrix;}GUI.color=old;}
 }
}
