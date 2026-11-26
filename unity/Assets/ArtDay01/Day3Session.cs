using UnityEngine;
using UnityEngine.SceneManagement;
using System.Collections.Generic;

public class Day3Session : MonoBehaviour
{
    public Day01Controller logic;
    public bool Locked => page != "";
    public string Notice { get; private set; }
    string page = "";
    readonly HashSet<string> seen = new HashSet<string>();
    readonly Dictionary<string,AudioClip> clips = new Dictionary<string,AudioClip>();
    readonly Dictionary<string,Texture2D> cards = new Dictionary<string,Texture2D>();
    AudioSource effects, air;
    float idle, stepTimer, observationTime, windTime, bellTime, highlight;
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
        if (!FindFirstObjectByType<AudioListener>()) gameObject.AddComponent<AudioListener>();
        effects = gameObject.AddComponent<AudioSource>();
        air = gameObject.AddComponent<AudioSource>();
        foreach (var clip in Resources.LoadAll<AudioClip>("Day3")) clips[clip.name] = clip;
        foreach (var card in Resources.LoadAll<Texture2D>("Day3")) cards[card.name] = card;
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
        if (logic.windAwake) windTime += Time.deltaTime;
        if (windTime >= 1) Observe("wind");
        if (logic.bellAwake) bellTime += Time.deltaTime;
        if (bellTime >= 2) Observe("ring");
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
    void OnGUI()
    {
        if (!Locked) {
            if (Time.time < highlight && stage >= 0) {
                Vector3 point = stage == 0 ? new Vector3(0,.15f,3.85f) : stage == 2 ? new Vector3(3.1f,1.4f,48.8f) : logic.windAwake ? new Vector3(6,2.1f,23) : new Vector3(-6,2.8f,22);
                var pos = logic.cameras[logic.ActiveCameraIndex].WorldToScreenPoint(point);
                GUI.Box(new Rect(pos.x-44, Screen.height-pos.y-28,88,26),"观察这里");
            }
            return;
        }
        GUI.depth = -10;
        int width = Mathf.Min(Screen.width-30,740);
        GUILayout.BeginArea(new Rect((Screen.width-width)/2,(Screen.height-310)/2,width,310),GUI.skin.box);
        GUILayout.Label(page=="title"?"神笔绘燕京 · 无声之晨":page=="journal"?"符号手札":page=="confirm"?"重新开始这段旅程？":page=="ending"?"游玩完成":"暂停");
        if (page=="title") GUILayout.Label("燕京失去了清晨。你拾起一支笔，远处的钟楼还没有醒。");
        if (page=="journal") {
            GUILayout.BeginHorizontal();
            foreach(string id in new[]{"wind","ring","stop"}) {
                if(seen.Contains(id) && cards.TryGetValue(id,out var img)) GUILayout.Label(img,GUILayout.Width(width/3-12),GUILayout.Height(100));
                else GUILayout.Label("尚未观察",GUILayout.Width(width/3-12));
            }
            GUILayout.EndHorizontal();
        }
        if (page=="ending") {
            GUILayout.Label("你补上的，是燕京的第一声清晨。");
            if (GUILayout.Button("返回标题")) Restart();
        } else if (page=="confirm") {
            if (GUILayout.Button("确认重开")) Restart();
            if (GUILayout.Button("取消")) Open("pause");
        } else {
            GUILayout.Label("WASD 移动 · P 落笔 · 左键拖画 · Tab 手札 · H 提示 · R 重置");
            GUILayout.Label("音量");
            AudioListener.volume = GUILayout.HorizontalSlider(AudioListener.volume,0,1);
            if (GUILayout.Button(page=="title"?"开始":"继续")) Open("");
            if (page=="pause" && GUILayout.Button("重新开始")) Open("confirm");
        }
        if ((page=="title" || page=="pause" || page=="ending") && GUILayout.Button("退出")) Application.Quit();
        GUILayout.EndArea();
    }
}

