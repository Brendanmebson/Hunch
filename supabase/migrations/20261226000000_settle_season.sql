-- Records how the leagues finished once they end, so season predictions earn points.
-- Daily at 04:00 Lagos from May to August; the function skips leagues already recorded.
select cron.schedule('hunch-settle-season', '0 3 * 5-8 *', $$ select hunch.call_edge_function('settle-season') $$);
