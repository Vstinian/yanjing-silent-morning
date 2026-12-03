using UnityEngine;
using UnityEngine.SceneManagement;
using System.Collections.Generic;

public class Day3Session : MonoBehaviour
{
    public Day01Controller logic;
    public bool Locked => page != "";
    public bool StopObserved => seen.Contains("stop");
    public string CurrentPage => page;
    public void RequestRestart(){Open("confirm");}
    public string Notice { get; private set; }
    string page = "";
    readonly HashSet<string> seen = new HashSet<string>();
    readonly Dictionary<string,AudioClip> clips = new Dictionary<string,AudioClip>();
    readonly Dictionary<string,Texture2D> cards = new Dictionary<string,Texture2D>();
    AudioSource effects, air;
    float idle, stepTimer, observationTime, highlight;
    int stage = -1, level;
    bool ended;
    static readonly string[][] hints = {
        new[]{"看看断桥两端。","缺口两侧各有一枚墨点。","按 P，用左键连接墨点，再收笔过桥。"},
        new[]{"看看院门和两侧机关。","门上的图案对应院内的物件。","分别圈住风轮和小铜钟，再观察小石兽。"},
        new[]{"看看钟楼门上的图。","石狮的目的地与你在小院见过的符号有关。","给与小铜钟同符号的支路补桥，再圈住石狮。"}
    };
    public void Begin(Day01Controller owner)
    {
        logic = owner;
        AudioListener.volume=.55f;
        if (!FindFirstObjectByType<AudioListener>()) gameObject.AddComponent<AudioListener>();
        effects = gameObject.AddComponent<AudioSource>();
        air = gameObject.AddComponent<AudioSource>();
        foreach (var clip in Resources.LoadAll<AudioClip>("Day3")) clips[clip.name] = clip;
        // Resource paths are stable; imported texture object names need not match filenames.
        var cardIds = new[]{"wind","ring","stop"};
        for (int i=0; i<cardIds.Length; i++) {
            string id=cardIds[i];
            var card = logic.observationCards!=null && i<logic.observationCards.Length ? logic.observationCards[i] : Resources.Load<Texture2D>("Day3/" + id);
            if (card) cards[id] = card;
            else Debug.LogError("JOURNAL_CARD_MISSING: Day3/" + id);
        }
        if (clips.TryGetValue("air",out var ambience)) { air.clip = ambience; air.loop = true; air.Play(); }
        Open("title");
    }
    void Open(string next)
    {
        page = next;
        Time.timeScale = Locked ? 0 : 1;
        AudioListener.pause = Locked;
    }
    public void Cue(string id)
    {
        if (clips.TryGetValue(id,out var clip)) effects.PlayOneShot(clip);
    }
    public void Progress(string text)
    {
        idle = 0;
        Notice = text;
    }
    void Observe(string id)
    {
        if (seen.Add(id)) Progress("手札收录了新的观察，按 Tab 查看。");
    }
    public bool HasObservation(string id) => seen.Contains(id);
    public void RecordAwakening(string id)
    {
        if (id == "WIND01") Observe("wind");
        if (id == "BELL01") Observe("ring");
    }
    public bool HandleInput()
    {
        if (page == "journal" || page == "pause") {
            if (Input.GetKeyDown(KeyCode.Tab) || Input.GetKeyDown(KeyCode.Escape)) Open("");
            return true;
        }
        if (Locked) return true;
        if (Input.GetKeyDown(KeyCode.Tab)) { Open("journal"); return true; }
        if (Input.GetKeyDown(KeyCode.Escape)) { Open("pause"); return true; }
        return false;
    }
    void Update()
    {
        if (Locked || !logic) return;
        float z = logic.player.position.z;
        int next = z < 14 ? 0 : z < 32 ? 1 : 2;
        if (next != stage) { stage = next; level = 0; Progress(""); }
        idle += Time.deltaTime;
        if (idle >= 60 && idle-Time.deltaTime < 60) Notice = "需要提示？按 H。";
        if (Input.GetKeyDown(KeyCode.H)) {
            if (level == 0) highlight = Time.time + 4;
            Progress(hints[stage][Mathf.Min(level,2)]);
            level++;
        }
        // Also reconcile already-awake mechanisms before opening a journal on restored state.
        if (logic.windAwake) Observe("wind");
        if (logic.bellAwake) Observe("ring");
        if (logic.ActiveCameraIndex == 1) observationTime += Time.deltaTime;
        if (observationTime >= 4) Observe("stop");
        if (logic.LionMoving && !logic.Stopped) {
            stepTimer -= Time.deltaTime;
            if (stepTimer <= 0) { Cue("step"); stepTimer = .5f; }
        }
        if (logic.finished && z >= 50 && !ended) { ended = true; logic.InspectCamera(3); Open("ending"); AudioListener.pause = false; }
    }
    void Restart()
    {
        Open("");
        SceneManager.LoadScene(SceneManager.GetActiveScene().buildIndex);
    }
    void OnDestroy() { Time.timeScale = 1; AudioListener.pause = false; }
    void OnGUI(){using(new YanjingFlatUI.Scope(-10)){
        if(!Locked){if(Time.time<highlight&&stage>=0){
            Vector3 point=stage==0?new Vector3(0,.15f,3.85f):stage==2?new Vector3(3.1f,1.4f,48.8f):logic.windAwake?new Vector3(6,2.1f,23):new Vector3(-6,2.8f,22);
            var p=logic.cameras[logic.ActiveCameraIndex].WorldToScreenPoint(point);var rect=new Rect(p.x-44,Screen.height-p.y-28,88,28);
            YanjingFlatUI.Panel(rect);GUI.Label(new Rect(rect.x+8,rect.y+4,80,22),"观察这里",YanjingFlatUI.Text);
        }return;}
        YanjingFlatUI.Fill(new Rect(0,0,Screen.width,Screen.height),new Color32(38,57,68,153));
        float width=Mathf.Min(Screen.width-30,760),height=page=="journal"?390:300;
        var panel=new Rect((Screen.width-width)/2,(Screen.height-height)/2,width,height);YanjingFlatUI.Panel(panel);
        GUILayout.BeginArea(new Rect(panel.x+28,panel.y+28,width-56,height-56));
        GUILayout.Label(page=="title"?"神笔绘燕京 · 无声之晨":page=="journal"?"符号手札":page=="confirm"?"重新开始这段旅程？":page=="ending"?"你补上的，是燕京的第一声清晨。":"暂停",YanjingFlatUI.Heading);
        GUILayout.Space(16);
        if(page=="title")GUILayout.Label("燕京失去了清晨。你拾起一支笔，远处的钟楼还没有醒。",YanjingFlatUI.Text);
        if(page=="journal"){
            GUILayout.BeginHorizontal();foreach(string id in new[]{"wind","ring","stop"}){
                if(seen.Contains(id)){
                    if(cards.TryGetValue(id,out var image))GUILayout.Label(image,GUIStyle.none,GUILayout.Width((width-68)/3),GUILayout.Height(110));
                    else GUILayout.Label(id=="wind"?"风：风轮转动，吹动布旗。":id=="ring"?"鸣：铜钟摆动，发出声音。":"止：小石兽在符号前停下。",YanjingFlatUI.Text,GUILayout.Width((width-68)/3),GUILayout.Height(110));
                }else GUILayout.Label("尚未观察",YanjingFlatUI.Text,GUILayout.Width((width-68)/3),GUILayout.Height(110));
            }GUILayout.EndHorizontal();
        }
        if(page=="title"||page=="journal"||page=="pause"){
            GUILayout.Space(16);GUILayout.Label("WASD 移动 · P 落笔或收笔 · 左键拖画 · Tab 手札 · H 提示 · R 局部重置 · Esc 返回",YanjingFlatUI.Text);
            GUILayout.Space(8);GUILayout.BeginHorizontal();GUILayout.Label("音量",YanjingFlatUI.Text,GUILayout.Width(42));
            AudioListener.volume=GUILayout.HorizontalSlider(AudioListener.volume,0,1,YanjingFlatUI.Track,YanjingFlatUI.Thumb,GUILayout.Width(180));GUILayout.EndHorizontal();
        }
        GUILayout.Space(14);GUILayout.BeginHorizontal();
        if(page=="confirm"){if(YanjingFlatUI.Button("重新开始"))Restart();if(YanjingFlatUI.Button("取消"))Open("pause");}
        else if(page=="ending"){if(YanjingFlatUI.Button("重新开始"))Restart();if(YanjingFlatUI.Button("返回标题"))Restart();}
        else{if(YanjingFlatUI.Button(page=="title"?"开始":"继续"))Open("");if(page=="pause"&&YanjingFlatUI.Button("重新开始"))Open("confirm");}
        GUILayout.EndHorizontal();GUILayout.EndArea();
    }}
}

