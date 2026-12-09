<?php

/**
 * Plugin Name:       Marquezy – Marquee Block & Announcement Bar
 * Plugin URI:        https://www.spacenerd.space/marquezy/
 * Description:       Announcement bar below the header, a Marquee block and a shortcode builder: 1–3 scrolling rows, straight, tilted or crossed.
 * Version:           1.1.0
 * Requires at least: 6.3
 * Requires PHP:      7.4
 * Author:            Vlad Zelinskyi
 * Author URI:        https://www.spacenerd.space/
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       marquezy
 *
 */
defined( 'ABSPATH' ) || exit;
if ( function_exists( 'marquezy_fs' ) ) {
    /*
     * The other version of Marquezy (free or premium) is already running: tell the SDK which one this file is,
     * so it can switch between them and keep the settings when one of the two is deleted.
     * Only the premium version has the /pro/ folder.
     */
    marquezy_fs()->set_basename( is_readable( dirname( __FILE__ ) . '/pro/pro.php' ), __FILE__ );
} else {
    /**
     * DO NOT REMOVE THIS IF, IT IS ESSENTIAL FOR THE `function_exists` CALL ABOVE TO PROPERLY WORK.
     */
    if ( !function_exists( 'marquezy_fs' ) ) {
        /**
         * Licensing and updates of the premium version (Freemius SDK).
         */
        function marquezy_fs() {
            global $marquezy_fs;
            if ( !isset( $marquezy_fs ) ) {
                require_once dirname( __FILE__ ) . '/vendor/freemius/start.php';
                $marquezy_fs = fs_dynamic_init( array(
                    'id'                => '47951',
                    'slug'              => 'marquezy',
                    'type'              => 'plugin',
                    'public_key'        => 'pk_69fda5cd1f9f192a8b0df6f388edd',
                    'is_premium'        => false,
                    'premium_suffix'    => 'Pro',
                    'has_addons'        => false,
                    'has_paid_plans'    => true,
                    'is_org_compliant'  => true,
                    'opt_in_moderation' => array(
                        'new'       => 100,
                        'updates'   => 0,
                        'localhost' => false,
                    ),
                    'menu'              => array(
                        'slug'    => 'marquezy',
                        'support' => false,
                        'parent'  => array(
                            'slug' => 'options-general.php',
                        ),
                    ),
                    'is_live'           => true,
                ) );
            }
            return $marquezy_fs;
        }

        marquezy_fs();
        do_action( 'marquezy_fs_loaded' );
    }
    define( 'MARQUEZY_VERSION', '1.1.0' );
    define( 'MARQUEZY_PLUGIN_FILE', __FILE__ );
    define( 'MARQUEZY_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
    define( 'MARQUEZY_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
    define( 'MARQUEZY_PLUGIN_BASENAME', plugin_basename( __FILE__ ) );
    require_once MARQUEZY_PLUGIN_DIR . 'includes/core.php';
    /**
     * Uninstall: removes the plugin's options (bar settings, saved shortcodes, what the premium
     * version adds). Posts with the Marquee block or the [marquezy] shortcode are left untouched.
     * Runs through the SDK, so deleting the free version after moving to the premium one
     * (or the other way round) keeps the settings.
     */
    function marquezy_uninstall_cleanup() {
        // The other version (free or premium) is still installed: the settings belong to it too.
        if ( file_exists( WP_PLUGIN_DIR . '/marquezy/marquezy.php' ) && file_exists( WP_PLUGIN_DIR . '/marquezy-premium/marquezy.php' ) ) {
            return;
        }
        delete_option( 'marquezy_options' );
        delete_option( 'marquezy_shortcodes' );
        delete_option( 'marquezy_shortcodes_next_id' );
        delete_option( 'marquezy_pro_bars' );
        delete_option( 'marquezy_pro_bars_next_id' );
        delete_option( 'marquezy_pro_dynamic_gen' );
        delete_transient( 'marquezy_pro_fs_threshold' );
    }

    marquezy_fs()->add_action( 'after_uninstall', 'marquezy_uninstall_cleanup' );
}