/**
 * 01_マーカー追加(トラック番号指定).jsx
 * 
 * Premiere Pro ExtendScript
 * 入力ダイアログで指定したオーディオトラックに対して、自動でマーカーを追加します。
 * 
 * 【色のルール】
 * - 1周目のループ: 全て赤
 * - 2周目のループ: 1曲目だけ赤、それ以降は緑
 * - 3周目以降のループ: 全て緑
 */

(function() {
    var project = app.project;
    if (!project) {
        alert("プロジェクトが開かれていません。");
        return;
    }

    var sequence = project.activeSequence;
    if (!sequence) {
        alert("アクティブなシーケンスが見つかりません。");
        return;
    }

    var audioTracks = sequence.audioTracks;
    var numAudioTracks = audioTracks.numTracks;

    if (numAudioTracks === 0) {
        alert("オーディオトラックが存在しません。");
        return;
    }

    // --- トラックの指定ダイアログ ---
    // ScriptUI（ドロップダウン等）が JSX Launcher 環境で動作しないため、
    // ネイティブで動作が保証されている prompt を使用します。
    var trackInput = prompt("処理したいオーディオトラックの番号を半角数字で入力してください。\n（例：A1 なら 1、A10 なら 10）\n\n現在の総トラック数: " + numAudioTracks, "1", "トラック指定");

    if (trackInput === null) {
        return; // キャンセル
    }

    // 全角数字を半角に変換、空白除去
    trackInput = trackInput.replace(/[０-９]/g, function(s) {
        return String.fromCharCode(s.charCodeAt(0) - 0xFEE0);
    });
    trackInput = trackInput.replace(/\s+/g, "");
    var targetTrackNum = parseInt(trackInput, 10);

    if (isNaN(targetTrackNum) || targetTrackNum < 1 || targetTrackNum > numAudioTracks) {
        alert("エラー：1 から " + numAudioTracks + " までの正しい数字を入力してください。");
        return;
    }

    var targetTrackIndex = targetTrackNum - 1;
    var track = audioTracks[targetTrackIndex];
    var clips = track.clips;

    if (clips.numItems === 0) {
        alert("指定されたトラック（A" + targetTrackNum + "）にはクリップが存在しません。");
        return;
    }

    // 重複チェック関数
    function isMarkerAtTime(markersObj, seconds) {
        var currentMarker = markersObj.getFirstMarker();
        while (currentMarker) {
            if (Math.abs(currentMarker.start.seconds - seconds) < 0.001) {
                return true;
            }
            currentMarker = markersObj.getNextMarker(currentMarker);
        }
        return false;
    }

    // クリップを配列に入れて時間順にソート（APIの並び順崩れ防止）
    var trackClipsArray = [];
    for (var c = 0; c < clips.numItems; c++) {
        trackClipsArray.push(clips[c]);
    }
    trackClipsArray.sort(function(a, b) {
        return a.start.seconds - b.start.seconds;
    });

    var markersObj = sequence.markers;
    var addedCount = 0;
    var trackLabel = "A" + targetTrackNum;
    var firstSongName = trackClipsArray[0].projectItem.name;
    var loopCount = 1;

    // トラック内の全てのクリップをスキャン
    for (var j = 0; j < trackClipsArray.length; j++) {
        var currentClip = trackClipsArray[j];
        var clipName = currentClip.projectItem.name;
        var startTime = currentClip.start.seconds;

        // 2曲目以降で、最初の曲名と同じならループカウント増加
        if (j > 0 && clipName === firstSongName) {
            loopCount++;
        }

        if (!isMarkerAtTime(markersObj, startTime)) {
            var newMarker = markersObj.createMarker(startTime);
            newMarker.name = trackLabel;
            
            var colorIndex = 0; // 0=Green
            var colorName = "Green";

            if (loopCount === 1) {
                colorIndex = 1; // 赤
                colorName = "Red";
            } else if (loopCount === 2) {
                if (clipName === firstSongName) {
                    colorIndex = 1; // 赤
                    colorName = "Red";
                } else {
                    colorIndex = 0; // 緑
                    colorName = "Green";
                }
            } else if (loopCount >= 3) {
                colorIndex = 0; // 緑
                colorName = "Green";
            }

            if (typeof newMarker.setColorByIndex !== "undefined") {
                newMarker.setColorByIndex(colorIndex);
            }
            
            newMarker.comments = colorName;
            addedCount++;
        }
    }

    if (addedCount === 0) {
        alert("すべての開始位置にすでにマーカーが存在します。");
    }

})();
