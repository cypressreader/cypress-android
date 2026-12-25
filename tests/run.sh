#!/bin/bash
# Runs the whole CyPress test suite against www/index.html (or APP=/path/to/index.html).
# Needs: node, a global Playwright install (npm i -g playwright) and its Chromium.
# Screenshots and scratch files go to $OUT (default /tmp/t). Takes about ten minutes.
cd "$(dirname "$0")"
node extract.js || exit 1
for f in syntax boot daily_real trend_strip feed_rhythm pdf_layout dek reader_text reader_bar mixing dynside timeline continuous delight patterns control alive triage power flow honest cover_lead copy_consistency export_colophon teach_folder edition_taps card_scrim reader_figure deep_scroll cover_tablet pdf_dropcap export_quotes feed_pool theme_fonts privacy_hosts recs_preload word_join open_smooth export_story cover_preview side_reading no_ads_cover saved_filters card_truncation milestone_badge masthead_gap story_cluster cover_picker col_fill swipe_pages pdf_overhaul pdf_text body_trio side_labels menu focus_crop end_card img_fallback wire_tick cover_art ready_mark polish_nits column_voids text_size hero_once brief_quote brief_lead pdf_magazine parity_167 yt_inline end_mark hero_gap clean_extract menu_clear feed_text_row drawer_promo bar_labels slow_load refresh_ind perf_scroll story_pos reader_asides pdf_crops preload_instant cover_fit cover_rules cover_crop feeds_drawer scroll_cost tap_identity pdf_export pdf_export_native feed_assignment add_feed brief_links theme_picker position_slider stats_count grid_holes feed_picker blocked_fetch photo_credit last_page_label junk_text hub_dedupe share_short img_retry stand_in_saved drop_cap instant_open md_inline eye boot_cached briefing today_since deep deep2 deep3 native feat_run spt st2 st3 st4 st5 st6 st7b st8 st9 st11 st12 st13 st14 st15 st16 st17 st18 st19 st20 st21 st22 st24 st25 st26 st27 st28 st29 st30 layout feed_search feed_discovery feed_opml add_dialog tts_sync widget_push body_images cover_wide card_clip card_parallax story_divider generic_extract cinematic settings_ux flagship mode_toggle; do
  echo "=== $f"; timeout 900 node $f.js 2>&1 | grep -E "FAIL|^bad|passed|failed|BOOT|rror" | tail -8
done
echo "=== st10"; ACC=1 timeout 300 node st10.js 2>&1 | grep -E "FAIL|^bad" | tail -4
echo ALLDONE
