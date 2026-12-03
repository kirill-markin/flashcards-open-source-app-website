---
title: "AnkiのFSRS設定を変えたあと、復習日を確認する方法"
description: "AnkiでFSRS設定を保存したら、prop:resched=0で再計算されたカードを探せます。復習日の確認、回答履歴の見分け方、直前の保存を元に戻す手順を紹介します。"
date: "2026-12-03"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/5fa45db2383c36c8e5f462fb9ca6a559326f09e7113dbed1ddd6a6839716c82f.webp"
keywords:
  - "Anki FSRS 再スケジュール"
  - "変更時に復習予定を再計算する"
  - "Anki 復習日 確認"
  - "prop:resched"
---

Ankiの検証用デッキで**目標保持率**を90%から95%に上げると、7日後に復習する予定だったカードの期限が3日後に早まりました。このときは**変更時に復習予定を再計算する**をオンにして保存しています。設定を保存したばかりなら、デスクトップ版Ankiの**カード管理**で `prop:resched=0` と検索すると、その日に再計算されたカードを探せます。[Anki公式マニュアルの検索条件（英語）](https://docs.ankiweb.net/manual/searching#other-searches)

![舞台で二つの木のスツールが床のテープ印からずれ、係員が一つの位置を確かめている](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/5fa45db2383c36c8e5f462fb9ca6a559326f09e7113dbed1ddd6a6839716c82f.webp)

## カード管理で復習日を確かめる

デスクトップ版Ankiで**カード管理**を開きます。検索欄の左にある切り替えボタンが**ノート**なら、**カード**に切り替えて `prop:resched=0` を入力します。特定のデッキを見るなら `prop:resched=0 deck:Vocabulary` のようにデッキ名を加えます。共有プリセットの設定を変えたときは、まずデッキを絞らずに検索すると、ほかのデッキのカードも拾えます。[Anki公式マニュアルの表示モード（英語）](https://docs.ankiweb.net/manual/browsing#table-modes)

`prop:resched=0` はAnkiでの今日、`prop:resched=-1` は昨日の記録を探します。日付はAnkiで設定した学習日の切り替え時刻が基準です。同じ日に**復習日を設定**で手動変更したカードも結果に出ます。[Anki公式マニュアルの学習日の切り替え（英語）](https://docs.ankiweb.net/manual/preferences#scheduler)・[Anki 26.09.4の検索条件の読み取り](https://github.com/ankitects/anki/blob/26.09.4/rslib/src/search/parser.rs#L490-L497)・[履歴を検索する処理](https://github.com/ankitects/anki/blob/26.09.4/rslib/src/search/sqlwriter.rs#L336-L369)

復習カードの現在の期限は、一覧の**期限 / 位置**列で確認できます。列が見当たらなければ、一覧の見出しを右クリックして表示します。検索が拾うのは再スケジュールの記録なので、再計算後も日付が同じカードが出ることがあります。何日動いたかは、同じカードの保存前後の日付を見比べると分かります。これから設定を変えるなら、復習日が表示されているカードを数枚選び、保存前の日付を控えておくと確認が簡単です。[Anki公式マニュアルの列の説明（英語）](https://docs.ankiweb.net/manual/browsing#columns)・[Anki 26.09.4の期限と履歴の更新処理](https://github.com/ankitects/anki/blob/26.09.4/rslib/src/scheduler/fsrs/memory_state.rs#L231-L243)

## 履歴の「復習予定を変更」は何を表す？

カードを右クリックして**カード情報**を開き、下の履歴で保存したころの**日時**、**種類**、**評価**を見ます。**種類**が**復習予定を変更**、**評価**が `0` の行は、Ankiが再計算を記録したものです。手動で**復習日を設定**した場合は**種類**が**手動**になります。[Anki公式マニュアルのカード情報（英語）](https://docs.ankiweb.net/manual/stats#card-info)・[Anki 26.09.4の履歴表示](https://github.com/ankitects/anki/blob/26.09.4/ts/routes/card-info/Revlog.svelte)・[履歴の日本語表示](https://github.com/ankitects/anki-core-i18n/blob/49925703d0e1c2328cae2b7f7ade286ed147976d/core/ja/card-stats.ftl#L17-L26)

回答ボタンに対応する評価は `1`〜`4` です。検証では、先に**簡単**を押したときの評価 `4` の行に加えて、再計算で評価 `0` の行が1件増えました。履歴の日時は、回答や再計算が行われた時点を示します。次の復習日はカード一覧の**期限 / 位置**で確認できます。

## 直前の保存を元に戻す

**編集**メニューを開き、**元に戻す**の対象を確認します。**デッキオプション**と表示され、取り消したい保存が直前の操作だと分かる場合に実行してください。そのあとに回答や編集をして別の操作名が表示されていたら、そこで止めます。Ankiは最後に行った操作から取り消します。[Anki公式マニュアルの取り消し操作（英語）](https://docs.ankiweb.net/manual/browsing#edit)

取り消したら、**目標保持率**と、控えておいたカードの**期限 / 位置**を見直します。今回の検証では保持率が95%から90%に戻り、再計算で動いた2枚の期限も元の日付に戻りました。保存時に追加された履歴の行が消え、2枚とも `prop:resched=0` の検索結果から外れました。

**変更時に復習予定を再計算する**が効くのは、その回の保存です。オプションを開き直すとオフに戻ります。目標保持率を変えてオフのまま保存すると、既存の期限はそのままで、次に各カードに回答するときから新しい保持率が使われます。[Anki公式マニュアルの再スケジュール設定（英語）](https://docs.ankiweb.net/manual/deck-options#reschedule-cards-on-change)・[設定の日本語ヘルプ](https://github.com/ankitects/anki-core-i18n/blob/49925703d0e1c2328cae2b7f7ade286ed147976d/core/ja/deck-config.ftl#L311-L319)

## 90%から95%に上げたとき、どのカードが動いた？

FSRSを有効にした一時コレクションで、`Vocabulary` と `Phrases` に同じプリセットを割り当て、`Other` には別のプリセットを使いました。3枚にそれぞれ1回だけ**簡単**で回答し、`ticket` は新規のままにしました。`Vocabulary` のデッキオプションで共有プリセットの**目標保持率**を90%から95%に変更し、再計算をオフにして保存しました。その保存を取り消してから、同じ変更を再計算オンで保存しました。

| デッキとカード | 保存前 | 再計算オフ | 再計算オン | オンの保存を取り消したあと |
| --- | ---: | ---: | ---: | ---: |
| `Vocabulary` の `platform` | 7日後 | 7日後 | 3日後 | 7日後 |
| `Phrases` の `take a seat` | 8日後 | 8日後 | 2日後 | 8日後 |
| `Other` の `north` | 6日後 | 6日後 | 6日後 | 6日後 |
| `Vocabulary` の `ticket` | 新規 | 新規 | 新規 | 新規 |

オンで保存した直後、`prop:resched=0` には `platform` と `take a seat` が出ました。`deck:Vocabulary` を加えると `platform` だけが出ました。表の日数は、この4枚で得られた結果です。復習履歴や復習間隔に加わるばらつきによって、同じ設定変更でもカードごとに結果は変わります。

デッキの**オプション**で**目標保持率**の**プリセット**欄を変えると、その値を使うほかのデッキにも変更が及びます。同じプリセットを使っていても、**このデッキ**で独自の値を設定しているデッキは、そちらの値が優先されます。別のプリセットを使うデッキには、そのプリセットの値が適用されます。FSRS自体のオン・オフはコレクション全体の設定です。[Anki公式マニュアルの目標保持率（英語）](https://docs.ankiweb.net/manual/deck-options#desired-retention)・[Anki 26.09.4の保持率の適用処理](https://github.com/ankitects/anki/blob/26.09.4/rslib/src/deckconfig/update.rs#L231-L279)

保持率の選び方は[AnkiのFSRS設定ガイド](/ja/blog/fsrs-settings/)、復習件数が増えたときにほかの原因も調べるなら[Ankiで復習が増える理由](/ja/blog/why-are-there-so-many-anki-reviews/)を参照してください。

*2026年12月3日、macOS 26.6.1（Appleシリコン）とPython 3.13.17でAnki 26.09.4（ビルド `c06370ff`）のバックエンドを使い、一時コレクションで復習日、履歴、検索結果を確認しました。デスクトップ版の操作手順と日本語表示は公式マニュアルと公開版のソースに基づきます。本文の作成と検証にAIを使用し、カバー画像もAIで生成しました。[Anki 26.09.4のリリース](https://github.com/ankitects/anki/releases/tag/26.09.4)*
