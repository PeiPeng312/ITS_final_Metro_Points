import { useMemo, useState } from 'react';

const LINE_META = {
  BR: {
    colorName: '棕線',
    lineName: '文湖線',
    order: 1,
  },
  R: {
    colorName: '紅線',
    lineName: '淡水信義線',
    order: 2,
  },
  G: {
    colorName: '綠線',
    lineName: '松山新店線',
    order: 3,
  },
  O: {
    colorName: '橘線',
    lineName: '中和新蘆線',
    order: 4,
  },
  BL: {
    colorName: '藍線',
    lineName: '板南線',
    order: 5,
  },
  Y: {
    colorName: '黃線',
    lineName: '環狀線',
    order: 6,
  },
  OTHER: {
    colorName: '其他',
    lineName: '其他路線',
    order: 99,
  },
};

function normalizeText(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/站/g, '')
    .replace(/臺/g, '台');
}

function getLineCodeFromStationId(stationId = '') {
  const match = String(stationId).match(/^[A-Z]+/);
  return match?.[0] || 'OTHER';
}

function getStationLineCodes(station) {
  if (Array.isArray(station.line_ids) && station.line_ids.length > 0) {
    return [...new Set(station.line_ids)];
  }

  if (Array.isArray(station.lines) && station.lines.length > 0) {
    return [...new Set(station.lines.map((line) => line.line_id).filter(Boolean))];
  }

  if (station.line_id) {
    return [station.line_id];
  }

  return [getLineCodeFromStationId(station.station_id)];
}

function getLineSequence(station, lineCode) {
  const matchedLine = station.lines?.find((line) => line.line_id === lineCode);
  const sequence = Number(matchedLine?.sequence);

  return Number.isFinite(sequence) ? sequence : 9999;
}

function getLineDisplay(lineCode, station) {
  const stationLine = station?.lines?.find((line) => line.line_id === lineCode);
  const meta = LINE_META[lineCode] || LINE_META.OTHER;

  return {
    code: lineCode,
    colorName: meta.colorName,
    lineName: stationLine?.line_name || meta.lineName || lineCode,
    order: meta.order,
  };
}

function buildStationGroups(stations) {
  const groups = new Map();

  stations.forEach((station) => {
    const lineCodes = getStationLineCodes(station);

    lineCodes.forEach((lineCode) => {
      const lineDisplay = getLineDisplay(lineCode, station);

      if (!groups.has(lineCode)) {
        groups.set(lineCode, {
          ...lineDisplay,
          stations: [],
          stationNameSet: new Set(),
        });
      }

      const group = groups.get(lineCode);

      if (!group.stationNameSet.has(station.station_name)) {
        group.stationNameSet.add(station.station_name);
        group.stations.push({
          ...station,
          lineCode,
          lineSequence: getLineSequence(station, lineCode),
        });
      }
    });
  });

  return [...groups.values()]
    .map((group) => ({
      ...group,
      stations: group.stations.sort((a, b) => {
        if (a.lineSequence !== b.lineSequence) {
          return a.lineSequence - b.lineSequence;
        }

        return String(a.station_name).localeCompare(String(b.station_name), 'zh-Hant');
      }),
    }))
    .sort((a, b) => a.order - b.order);
}

export default function StationSelect({
  label,
  value,
  stations = [],
  onChange,
  accent,
}) {
  const [keyword, setKeyword] = useState('');

  const stationGroups = useMemo(() => buildStationGroups(stations), [stations]);

  const filteredGroups = useMemo(() => {
    const query = normalizeText(keyword);

    if (!query) {
      return stationGroups;
    }

    return stationGroups
      .map((group) => {
        const groupText = normalizeText(
          `${group.colorName} ${group.lineName} ${group.code}`,
        );

        const isLineMatched = groupText.includes(query);

        const filteredStations = isLineMatched
          ? group.stations
          : group.stations.filter((station) => {
            const stationText = normalizeText(
              [
                station.station_name,
                station.station_key,
                station.station_id,
                station.line_ids?.join(' '),
                station.line_names?.join(' '),
              ]
                .filter(Boolean)
                .join(' '),
            );

            return stationText.includes(query);
          });

        return {
          ...group,
          stations: filteredStations,
        };
      })
      .filter((group) => group.stations.length > 0);
  }, [keyword, stationGroups]);

  const selectedStation = stations.find((station) => station.station_name === value);

  const selectedLines = selectedStation
    ? getStationLineCodes(selectedStation).map((lineCode) =>
      getLineDisplay(lineCode, selectedStation),
    )
    : [];

  const visibleStationNames = new Set(
    filteredGroups.flatMap((group) =>
      group.stations.map((station) => station.station_name),
    ),
  );

  function handleChange(event) {
    onChange(event.target.value);
    setKeyword('');
  }

  return (
    <label className="field-card station-select-card" style={{ '--dot': accent }}>
      <span className="field-label">{label}</span>

      <input
        className="station-search-input"
        type="search"
        value={keyword}
        placeholder={`搜尋${label}，例如：中山、紅線、板南線`}
        onChange={(event) => setKeyword(event.target.value)}
      />

      <select value={value} onChange={handleChange}>
        {value && !visibleStationNames.has(value) && (
          <option value={value}>{value}</option>
        )}

        {filteredGroups.length === 0 && (
          <option value="" disabled>
            找不到符合的捷運站
          </option>
        )}

        {filteredGroups.map((group) => (
          <optgroup
            key={group.code}
            label={`${group.colorName}｜${group.lineName}`}
          >
            {group.stations.map((station) => (
              <option
                key={`${group.code}-${station.station_id || station.station_key || station.station_name}`}
                value={station.station_name}
              >
                {station.station_name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>

      {selectedLines.length > 0 && (
        <div className="station-line-chips">
          {selectedLines.map((line) => (
            <span key={line.code} className="station-line-chip">
              {line.colorName}・{line.lineName}
            </span>
          ))}
        </div>
      )}
    </label>
  );
}