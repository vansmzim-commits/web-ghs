<?php
/**
 * Plugin Name: GHS Beranda Baru
 * Description: Menampilkan beranda desain baru Global Hospitality Sukabumi (2026). Desain diambil dari GitHub vansmzim-commits/Web-GHS (situs/beranda.html). Admin: ?ghs_beranda=lihat untuk pratinjau, aktifkan / matikan untuk pasang atau kembali ke beranda Oxygen lama, segarkan untuk ambil desain terbaru.
 * Version: 1.1.0
 * Author: GHS
 */
if (!defined('ABSPATH')) exit;

/* ==== GHS Beranda Baru (desain 2026) ====
 * Sumber desain: github.com/vansmzim-commits/Web-GHS (situs/beranda.html)
 * Admin: ?ghs_beranda=lihat (pratinjau) | aktifkan | matikan | segarkan
 */
if (!function_exists('ghsbb_url')) {
function ghsbb_url() { return 'https://raw.githubusercontent.com/vansmzim-commits/Web-GHS/main/situs/beranda.html'; }
function ghsbb_foto() { return 'https://cdn.jsdelivr.net/gh/vansmzim-commits/Web-GHS@main/foto/'; }
function ghsbb_html($segar = false) {
	$c = get_transient('ghsbb_html');
	if ($c && !$segar) return $c;
	$r = wp_remote_get(ghsbb_url(), array('timeout' => 20));
	if (!is_wp_error($r) && wp_remote_retrieve_response_code($r) == 200) {
		$b = wp_remote_retrieve_body($r);
		if (strpos($b, 'ghs-beranda') !== false) {
			update_option('ghsbb_cadangan', $b, false);
			set_transient('ghsbb_html', $b, HOUR_IN_SECONDS * 6);
			return $b;
		}
	}
	return get_option('ghsbb_cadangan', '');
}
function ghsbb_artikel() {
	$q = new WP_Query(array('post_type' => 'post', 'post_status' => 'publish', 'posts_per_page' => 3, 'ignore_sticky_posts' => true));
	$bln = array('', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember');
	$o = '<div style="margin-top:36px;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px">';
	while ($q->have_posts()) { $q->the_post();
		$img = get_the_post_thumbnail_url(get_the_ID(), 'medium_large');
		if (!$img) $img = ghsbb_foto() . 'asli-olah/angkatan.jpg';
		$cat = get_the_category(); $cat = $cat ? $cat[0]->name : 'Artikel';
		$ex = wp_trim_words(get_the_excerpt(), 24, '...');
		$tgl = get_the_date('j') . ' ' . $bln[(int) get_the_date('n')] . ' ' . get_the_date('Y');
		$o .= '<a href="' . esc_url(get_permalink()) . '" class="rv card" style="text-decoration:none;background:#F7F9FC;border-radius:20px;overflow:hidden;display:block"><div class="zc" style="height:190px"><img src="' . esc_url($img) . '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block"></div><div style="padding:18px 20px 22px"><p style="margin:0;font-size:12px;font-weight:600;color:#E8503A">' . esc_html($cat) . '</p><h3 style="margin:6px 0 8px;font-size:17px;line-height:1.35;font-weight:700">' . esc_html(get_the_title()) . '</h3><p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#5A6B82">' . esc_html($ex) . '</p><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span style="font-size:13px;color:#8A97A8">' . esc_html($tgl) . '</span><span style="font-size:13px;font-weight:600;color:#E8503A">Baca selengkapnya</span></div></div></a>';
	}
	wp_reset_postdata();
	return $o . '</div>';
}
function ghsbb_tampil() {
	$h = ghsbb_html();
	if (!$h) return false;
	ob_start(); wp_head(); $head = ob_get_clean();
	if (stripos($head, '<title') === false) $head = '<title>Global Hospitality Sukabumi | Pelatihan Kerja Hotel &amp; Kapal Pesiar</title>' . $head;
	ob_start(); if (function_exists('wp_body_open')) wp_body_open(); $bo = ob_get_clean();
	ob_start(); wp_footer(); $foot = ob_get_clean();
	$h = str_replace(array('<!--WP_HEAD-->', '<!--WP_BODY_OPEN-->', '<!--WP_FOOTER-->', '<!--GHS_ARTIKEL-->', '{{FOTO}}'), array($head, $bo, $foot, ghsbb_artikel(), ghsbb_foto()), $h);
	echo $h;
	return true;
}
add_action('template_redirect', function () {
	$a = isset($_GET['ghs_beranda']) ? sanitize_key($_GET['ghs_beranda']) : '';
	$admin = current_user_can('manage_options');
	if ($a && $admin) {
		if ($a === 'aktifkan') { update_option('ghsbb_aktif', 1); wp_safe_redirect(home_url('/')); exit; }
		if ($a === 'matikan') { update_option('ghsbb_aktif', 0); wp_safe_redirect(home_url('/')); exit; }
		if ($a === 'segarkan') { delete_transient('ghsbb_html'); delete_transient('ghsbb_kerangka'); ghsbb_kerangka(); ghsbb_html(true); wp_safe_redirect(home_url('/?ghs_beranda=lihat')); exit; }
		if ($a === 'lihat') { if (ghsbb_tampil()) exit; }
	}
	if (get_option('ghsbb_aktif') && is_front_page() && !is_paged() && !isset($_GET['s']) && !isset($_GET['p']) && !isset($_GET['page_id'])) {
		if (ghsbb_tampil()) exit;
	}
}, 1);

/* Kerangka (header + footer baru) di semua halaman lain */
function ghsbb_kerangka() {
	$c = get_transient('ghsbb_kerangka');
	if ($c) return $c;
	$r = wp_remote_get('https://raw.githubusercontent.com/vansmzim-commits/Web-GHS/main/situs/kerangka.html', array('timeout' => 20));
	if (!is_wp_error($r) && wp_remote_retrieve_response_code($r) == 200) {
		$b = wp_remote_retrieve_body($r);
		if (strpos($b, '<!--BAGIAN:selesai-->') !== false) {
			$b = str_replace('{{FOTO}}', ghsbb_foto(), $b);
			update_option('ghsbb_kerangka_cadangan', $b, false);
			set_transient('ghsbb_kerangka', $b, HOUR_IN_SECONDS * 6);
			return $b;
		}
	}
	return get_option('ghsbb_kerangka_cadangan', '');
}
function ghsbb_bagian($nama) {
	$k = ghsbb_kerangka();
	if (!$k) return '';
	$a = strpos($k, '<!--BAGIAN:' . $nama . '-->');
	if ($a === false) return '';
	$a += strlen('<!--BAGIAN:' . $nama . '-->');
	$b = strpos($k, '<!--BAGIAN:', $a);
	return $b === false ? substr($k, $a) : substr($k, $a, $b - $a);
}
function ghsbb_pakai_kerangka() {
	return get_option('ghsbb_aktif') && !is_admin() && !is_front_page() && !wp_doing_ajax() && !is_feed() && !isset($_GET['breakdance']) && !isset($_GET['oxygen']) && !isset($_GET['breakdance_iframe']);
}
add_action('wp_head', function () { if (ghsbb_pakai_kerangka()) echo ghsbb_bagian('head'); }, 99);
add_action('wp_body_open', function () { if (ghsbb_pakai_kerangka()) echo ghsbb_bagian('header'); }, 1);
add_action('wp_footer', function () {
	if (!ghsbb_pakai_kerangka()) return;
	echo '<template id="ghsbb-hdr">' . ghsbb_bagian('header') . '</template><script>(function(){if(!document.querySelector(".ghs-h")){var t=document.getElementById("ghsbb-hdr");document.body.insertBefore(t.content.cloneNode(true),document.body.firstChild);}})();</script>';
	echo ghsbb_bagian('footer');
}, 1);
}
