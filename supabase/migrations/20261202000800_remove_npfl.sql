-- NPFL is no longer offered. Clears it from databases that already loaded the reference data.
delete from hunch.season_picks where league = 'NPFL';
delete from hunch.season_leagues where league = 'NPFL';
