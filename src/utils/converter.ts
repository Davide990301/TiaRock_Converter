import {
  applyTiaToRockwellTagName,
  applyRockwellToTiaTagName,
  getRockwellDescriptionForTiaTag,
} from './conversionRules';

interface TiaTag {
  name: string;
  dataType: string;
  address?: string;
  comment?: string;
}

interface RockwellTag {
  name: string;
  tagType: string;
  dataType: string;
  radix: string;
  description?: string;
}

/** Estrae il nome del blocco FC/FB dal XML TIA (per TargetName L5X) */
function getTiaBlockName(xmlContent: string): string | null {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlContent, 'text/xml');
  const fc = xmlDoc.querySelector('SW.Blocks.FC, SW.Blocks.FB');
  if (!fc) return null;
  const nameEl = fc.querySelector('AttributeList Name');
  return nameEl?.textContent?.trim() || null;
}

/** Estrae tag/variabili da elementi PlcTag/Variable/DataBlock e da riferimenti Symbol nei blocchi FC/FB */
function parseTiaXML(xmlContent: string): TiaTag[] {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlContent, 'text/xml');

  const tags: TiaTag[] = [];
  const tagElements = xmlDoc.querySelectorAll('Tag, Variable, DataBlock, SW.Tags.PlcTag');
  tagElements.forEach((element) => {
    const name =
      element.getAttribute('Name') ||
      element.getAttribute('name') ||
      element.querySelector('Name')?.textContent?.trim() ||
      '';
    const dataType =
      element.getAttribute('DataType') ||
      element.getAttribute('Datatype') ||
      element.getAttribute('type') ||
      element.querySelector('DataTypeName')?.textContent?.trim() ||
      'BOOL';
    const address = element.getAttribute('Address') || element.querySelector('LogicalAddress')?.textContent?.trim() || '';
    const comment =
      element.querySelector('Comment')?.textContent ||
      element.querySelector('Comment MultiLanguageText')?.textContent ||
      '';

    if (name) {
      tags.push({ name, dataType, address, comment });
    }
  });

  // Riferimenti globali nei blocchi FC/FB: primo Component di ogni Symbol = nome radice (es. M3010_PV)
  const symbols = xmlDoc.querySelectorAll('Symbol');
  const seen = new Set(tags.map((t) => t.name));
  symbols.forEach((symbol) => {
    const firstComp = symbol.querySelector('Component');
    const name = firstComp?.getAttribute('Name')?.trim() || '';
    if (name && !seen.has(name)) {
      seen.add(name);
      tags.push({ name, dataType: 'DInt', comment: '' });
    }
  });

  return tags;
}

function parseTagsFile(content: string, isXML: boolean): TiaTag[] {
  if (isXML) {
    return parseTiaXML(content);
  }

  const lines = content.split('\n');
  const tags: TiaTag[] = [];

  lines.forEach((line, index) => {
    if (index === 0 || !line.trim()) return;

    const parts = line.split(/[,;]/);
    if (parts.length >= 2) {
      tags.push({
        name: parts[0]?.trim() || '',
        dataType: parts[1]?.trim() || 'BOOL',
        address: parts[2]?.trim() || '',
        comment: parts[3]?.trim() || ''
      });
    }
  });

  return tags;
}

function mapTiaDataTypeToRockwell(tiaType: string): { dataType: string; radix: string } {
  const typeMap: Record<string, { dataType: string; radix: string }> = {
    'BOOL': { dataType: 'BOOL', radix: 'Decimal' },
    'Bool': { dataType: 'BOOL', radix: 'Decimal' },
    'INT': { dataType: 'INT', radix: 'Decimal' },
    'Int': { dataType: 'INT', radix: 'Decimal' },
    'DINT': { dataType: 'DINT', radix: 'Decimal' },
    'DInt': { dataType: 'DINT', radix: 'Decimal' },
    'REAL': { dataType: 'REAL', radix: 'Float' },
    'Real': { dataType: 'REAL', radix: 'Float' },
    'WORD': { dataType: 'INT', radix: 'Hex' },
    'Word': { dataType: 'INT', radix: 'Hex' },
    'DWORD': { dataType: 'DINT', radix: 'Hex' },
    'DWord': { dataType: 'DINT', radix: 'Hex' },
    'STRING': { dataType: 'STRING', radix: 'ASCII' },
    'String': { dataType: 'STRING', radix: 'ASCII' },
    'BYTE': { dataType: 'SINT', radix: 'Hex' },
    'Byte': { dataType: 'SINT', radix: 'Hex' },
    'TIME': { dataType: 'DINT', radix: 'Decimal' },
    'Time': { dataType: 'DINT', radix: 'Decimal' },
  };

  return typeMap[tiaType] || { dataType: 'DINT', radix: 'Decimal' };
}

function convertTiaTagsToRockwell(tiaTags: TiaTag[]): RockwellTag[] {
  return tiaTags.map((tag) => {
    const { dataType, radix } = mapTiaDataTypeToRockwell(tag.dataType);
    const name = applyTiaToRockwellTagName(tag.name);
    const description =
      getRockwellDescriptionForTiaTag(tag.name) || tag.comment || '';

    return {
      name,
      tagType: 'Base',
      dataType,
      radix,
      description
    };
  });
}

/** Escape per attributi XML: evita caratteri che invalidano il parsing in Logix Designer */
function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Formato ExportDate come negli esempi Logix: "Mon Feb 09 21:10:10 2026" */
function formatL5XExportDate(): string {
  const d = new Date();
  const weekday = d.toLocaleString('en-US', { weekday: 'short' });
  const month = d.toLocaleString('en-US', { month: 'short' });
  const day = d.getDate().toString().padStart(2, '0');
  const h = d.getHours().toString().padStart(2, '0');
  const min = d.getMinutes().toString().padStart(2, '0');
  const sec = d.getSeconds().toString().padStart(2, '0');
  const year = d.getFullYear();
  return `${weekday} ${month} ${day} ${h}:${min}:${sec} ${year}`;
}

function generateL5X(tags: RockwellTag[], projectName: string): string {
  const timestamp = escapeXmlAttr(formatL5XExportDate());
  const safeProjectName = escapeXmlAttr(projectName);
  const routineName = escapeXmlAttr(projectName);

  let tagsXml = '';
  tags.forEach((tag) => {
    const name = escapeXmlAttr(tag.name);
    const descSafe = tag.description ? tag.description.replace(/]]>/g, ']]]]><![CDATA[>') : '';
    const defaultValue =
      tag.dataType === 'STRING' ? '' :
      tag.dataType === 'REAL' ? '0.0' : '0';
    tagsXml += `
<Tag Name="${name}" Class="Standard" TagType="${tag.tagType}" DataType="${tag.dataType}"${tag.dataType !== 'BOOL' ? ` Radix="${tag.radix}"` : ' Radix="Decimal"'} Constant="false" ExternalAccess="Read/Write">
${tag.description ? `<Description><![CDATA[${descSafe}]]></Description>
` : ''}<Data Format="Decorated">
<DataValue DataType="${tag.dataType}"${tag.dataType !== 'BOOL' ? ` Radix="${tag.radix}"` : ''} Value="${defaultValue}"/>
</Data>
</Tag>`;
  });

  // Struttura come negli esempi: TargetType="Routine", nessun Tasks, Routine Use="Target"
  const l5xContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<RSLogix5000Content SchemaRevision="1.0" SoftwareRevision="33.00" TargetName="${routineName}" TargetType="Routine" TargetSubType="RLL" TargetClass="Standard" ContainsContext="true" Owner="Converted from TIA Portal" ExportDate="${timestamp}" ExportOptions="References NoRawData L5KData DecoratedData Context Dependencies ForceProtectedEncoding AllProjDocTrans">
<Controller Use="Context" Name="${safeProjectName}">
<DataTypes Use="Context"/>
<Tags Use="Context">${tagsXml}
</Tags>
<Programs Use="Context">
<Program Use="Context" Name="MainProgram" Class="Standard">
<Routines Use="Context">
<Routine Use="Target" Name="${routineName}" Type="RLL">
<RLLContent>
<Rung Number="0" Type="N">
<Comment><![CDATA[Converted from TIA Portal - Please verify logic]]></Comment>
<Text><![CDATA[NOP();]]></Text>
</Rung>
</RLLContent>
</Routine>
</Routines>
</Program>
</Programs>
</Controller>
</RSLogix5000Content>`;

  return l5xContent;
}

function parseRockwellL5X(l5xContent: string): RockwellTag[] {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(l5xContent, 'text/xml');

  const tags: RockwellTag[] = [];
  const tagElements = xmlDoc.querySelectorAll('Tag');

  tagElements.forEach((element) => {
    const name = element.getAttribute('Name') || '';
    const tagType = element.getAttribute('TagType') || 'Base';
    const dataType = element.getAttribute('DataType') || 'DINT';
    const radix = element.getAttribute('Radix') || 'Decimal';
    const description = element.querySelector('Description')?.textContent || '';

    if (name) {
      tags.push({ name, tagType, dataType, radix, description });
    }
  });

  return tags;
}

function mapRockwellDataTypeToTia(rockwellType: string): string {
  const typeMap: Record<string, string> = {
    BOOL: 'Bool',
    BIT: 'Bool',
    INT: 'Int',
    DINT: 'DInt',
    REAL: 'Real',
    STRING: 'String',
    SINT: 'Byte',
    LINT: 'LInt',
  };

  return typeMap[rockwellType] || 'DInt';
}

function convertRockwellTagsToTia(rockwellTags: RockwellTag[]): TiaTag[] {
  return rockwellTags.map((tag) => {
    const dataType = mapRockwellDataTypeToTia(tag.dataType);
    const name = applyRockwellToTiaTagName(tag.name);

    return {
      name,
      dataType,
      comment: tag.description || ''
    };
  });
}

function generateTiaXML(tags: TiaTag[], projectName: string): string {
  const timestamp = new Date().toISOString();

  let tagsXml = '';
  tags.forEach((tag, index) => {
    tagsXml += `
    <SW.Tags.PlcTag ID="${index + 1}" CompositionName="Tags">
      <AttributeList>
        <Name>${tag.name}</Name>
        <DataTypeName>${tag.dataType}</DataTypeName>
        <LogicalAddress>%M${index * 4}.0</LogicalAddress>
        ${tag.comment ? `<Comment><MultiLanguageText Lang="it-IT">${tag.comment}</MultiLanguageText></Comment>` : ''}
      </AttributeList>
    </SW.Tags.PlcTag>`;
  });

  const tiaXmlContent = `<?xml version="1.0" encoding="utf-8"?>
<Document>
  <Engineering version="V17" />
  <DocumentInfo>
    <Created>${timestamp}</Created>
    <ExportSetting>WithDefaults</ExportSetting>
    <InstalledProducts>
      <Product>
        <DisplayName>Siemens TIA Portal</DisplayName>
        <DisplayVersion>V17</DisplayVersion>
      </Product>
    </InstalledProducts>
  </DocumentInfo>
  <SW.Tags.PlcTagTable ID="0" CompositionName="Tag Tables">
    <AttributeList>
      <Name>${projectName}_Tags</Name>
      <Comment>
        <MultiLanguageText Lang="it-IT">Converted from Rockwell Automation</MultiLanguageText>
      </Comment>
    </AttributeList>
    <ObjectList>${tagsXml}
    </ObjectList>
  </SW.Tags.PlcTagTable>
</Document>`;

  return tiaXmlContent;
}

export async function convertTiaToRockwell(tiaContent: string, tagsContent: string): Promise<string> {
  try {
    const isTagsXML = tagsContent.trim().startsWith('<?xml') || tagsContent.trim().startsWith('<');

    const tiaTags = parseTiaXML(tiaContent);
    const additionalTags = parseTagsFile(tagsContent, isTagsXML);

    const allTags = [...tiaTags, ...additionalTags];

    if (allTags.length === 0) {
      throw new Error('Nessun tag trovato nei file caricati. Verifica il formato dei file.');
    }

    const rockwellTags = convertTiaTagsToRockwell(allTags);

    const projectName = getTiaBlockName(tiaContent) || 'ConvertedProject';
    const l5xContent = generateL5X(rockwellTags, projectName);

    return l5xContent;
  } catch (error) {
    console.error('Errore durante la conversione:', error);
    throw new Error('Errore durante la conversione dei file. Verifica il formato dei file caricati.');
  }
}

export async function convertRockwellToTia(rockwellContent: string, tagsContent: string): Promise<string> {
  try {
    const rockwellTags = parseRockwellL5X(rockwellContent);

    const isTagsXML = tagsContent.trim().startsWith('<?xml') || tagsContent.trim().startsWith('<');
    const additionalTags = parseTagsFile(tagsContent, isTagsXML);

    const allTags = [...rockwellTags.map(tag => ({
      name: tag.name,
      dataType: mapRockwellDataTypeToTia(tag.dataType),
      comment: tag.description
    })), ...additionalTags];

    if (allTags.length === 0) {
      throw new Error('Nessun tag trovato nei file caricati. Verifica il formato dei file.');
    }

    const tiaTags = convertRockwellTagsToTia(rockwellTags);

    const projectName = 'ConvertedProject';
    const tiaXmlContent = generateTiaXML(tiaTags, projectName);

    return tiaXmlContent;
  } catch (error) {
    console.error('Errore durante la conversione:', error);
    throw new Error('Errore durante la conversione dei file. Verifica il formato dei file caricati.');
  }
}
